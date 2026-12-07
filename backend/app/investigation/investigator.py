
import re
import subprocess
from pathlib import Path

from app.models.models import (
    Incident,
    Project,
    Evidence,
    TestRun
)

from app.execution.workspace import (
    create_incident_workspace,
    cleanup_workspace,
    WorkspaceError
)


MAX_FILE_SIZE = 12000
MAX_TOTAL_SOURCE_SIZE = 60000
MAX_SOURCE_FILES = 40
MAX_LOG_SIZE = 12000

SOURCE_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".java", ".c", ".cpp", ".h", ".hpp",
    ".cs", ".go", ".rs", ".php", ".rb",
    ".html", ".css", ".sql"
}

IMPORTANT_FILES = {
    "requirements.txt",
    "pyproject.toml",
    "pipfile",
    "pipfile.lock",
    "poetry.lock",
    "package.json",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "pytest.ini",
    "setup.cfg",
    "tox.ini",
    "dockerfile",
    "docker-compose.yml",
    "docker-compose.yaml",
    "makefile",
    "cargo.toml",
    "go.mod",
    "pom.xml",
    "build.gradle",
    "build.gradle.kts"
}

IGNORED_DIRECTORIES = {
    ".git",
    ".venv",
    "venv",
    "env",
    "node_modules",
    "__pycache__",
    ".pytest_cache",
    "dist",
    "build",
    "coverage",
    "workspaces"
}

SECRET_FILE_NAMES = {
    ".env",
    ".env.local",
    ".env.production",
    "credentials.json",
    "secrets.json",
    "id_rsa",
    "id_ed25519"
}

SECRET_PATTERN = re.compile(
    r"(?i)(api[_-]?key|secret|password|passwd|token|"
    r"access[_-]?key|private[_-]?key)"
    r"(\s*[:=]\s*)"
    r"(['\"]?)[^\s,'\";]+"
)

GITHUB_TOKEN_PATTERN = re.compile(
    r"\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|"
    r"github_pat_[A-Za-z0-9_]{20,})\b"
)


def redact_secrets(text):
    text = SECRET_PATTERN.sub(
        r"\1\2[REDACTED]",
        text
    )

    text = GITHUB_TOKEN_PATTERN.sub(
        "[REDACTED_GITHUB_TOKEN]",
        text
    )

    return text


def run_git_command(workspace_path, arguments):
    command = [
        "git",
        "-C",
        str(workspace_path)
    ] + arguments

    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        timeout=15,
        check=True
    )

    return result.stdout.strip()


def collect_git_information(workspace_path, commit_sha):
    information = {
        "commit_sha": commit_sha,
        "commit_details": "",
        "recent_commits": "",
        "changed_files": []
    }

    try:
        information["commit_details"] = run_git_command(
            workspace_path,
            [
                "show",
                "-s",
                "--format=%H%n%an%n%aI%n%s",
                commit_sha
            ]
        )

        information["recent_commits"] = run_git_command(
            workspace_path,
            [
                "log",
                "-5",
                "--format=%h %aI %s"
            ]
        )

        changed_files = run_git_command(
            workspace_path,
            [
                "diff-tree",
                "--no-commit-id",
                "--name-only",
                "-r",
                commit_sha
            ]
        )

        information["changed_files"] = [
            item
            for item in changed_files.splitlines()
            if item
        ]

    except (
        subprocess.CalledProcessError,
        subprocess.TimeoutExpired
    ):
        information["collection_warning"] = (
            "Some Git commit information could not be collected."
        )

    return information


def is_relevant_file(relative_path):
    path = Path(relative_path)

    if any(
        part.lower() in IGNORED_DIRECTORIES
        for part in path.parts
    ):
        return False

    filename = path.name.lower()

    if filename in SECRET_FILE_NAMES:
        return False

    if filename.startswith(".env"):
        return False

    if filename.endswith((".pem", ".key", ".p12", ".pfx")):
        return False

    if path.suffix.lower() in SOURCE_EXTENSIONS:
        return True

    if filename in IMPORTANT_FILES:
        return True

    return False


def collect_source_files(workspace_path):
    collected_files = {}
    total_size = 0

    try:
        tracked_files = run_git_command(
            workspace_path,
            ["ls-files"]
        ).splitlines()

    except (
        subprocess.CalledProcessError,
        subprocess.TimeoutExpired
    ):
        return collected_files

    for relative_path in tracked_files:
        if len(collected_files) >= MAX_SOURCE_FILES:
            break

        if not is_relevant_file(relative_path):
            continue

        file_path = Path(workspace_path) / relative_path

        try:
            if file_path.is_symlink() or not file_path.is_file():
                continue

            file_size = file_path.stat().st_size

            if file_size > MAX_FILE_SIZE:
                continue

            if total_size + file_size > MAX_TOTAL_SOURCE_SIZE:
                break

            content = file_path.read_text(
                encoding="utf-8",
                errors="replace"
            )

            content = redact_secrets(content)

            collected_files[relative_path] = content
            total_size += file_size

        except (OSError, UnicodeError):
            continue

    return collected_files


def collect_database_evidence(db, incident_id):
    evidence_records = (
        db.query(Evidence)
        .filter(Evidence.incident_id == incident_id)
        .order_by(Evidence.created_at.asc())
        .all()
    )

    test_runs = (
        db.query(TestRun)
        .filter(TestRun.incident_id == incident_id)
        .order_by(TestRun.created_at.asc())
        .all()
    )

    evidence = []

    for item in evidence_records:
        evidence.append({
            "type": item.evidence_type,
            "command": item.command,
            "exit_code": item.exit_code,
            "output": redact_secrets(
                (item.output or "")[-MAX_LOG_SIZE:]
            ),
            "created_at": (
                item.created_at.isoformat()
                if item.created_at else None
            )
        })

    test_history = []

    for item in test_runs:
        test_history.append({
            "test_type": item.test_type,
            "command": item.command,
            "result": item.result,
            "exit_code": item.exit_code,
            "logs": redact_secrets(
                (item.logs or "")[-MAX_LOG_SIZE:]
            ),
            "created_at": (
                item.created_at.isoformat()
                if item.created_at else None
            )
        })

    return evidence, test_history


def collect_investigation_context(db, incident_id):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if not incident:
        raise ValueError("Incident not found.")

    project = (
        db.query(Project)
        .filter(Project.id == incident.project_id)
        .first()
    )

    if not project:
        raise ValueError("Associated project not found.")

    evidence, test_history = collect_database_evidence(
        db,
        incident.id
    )

    context = {
        "incident": {
            "id": incident.id,
            "title": incident.title,
            "error_message": redact_secrets(
                incident.error_message or ""
            ),
            "status": incident.status,
            "reproduction_status": incident.reproduction_status
        },
        "project": {
            "name": project.name,
            "repository_url": project.repository_url,
            "language": project.language,
            "framework": project.framework,
            "default_branch": project.default_branch
        },
        "repository_commit": incident.commit_sha or project.commit_sha,
        "baseline_evidence": evidence,
        "test_history": test_history,
        "git_information": {},
        "source_files": {},
        "collection_warnings": []
    }

    commit_sha = incident.commit_sha or project.commit_sha

    if not commit_sha:
        context["collection_warnings"].append(
            "No saved commit SHA is available. "
            "Repository source files were not collected."
        )
        return context

    workspace_path = None

    try:
        workspace_path = create_incident_workspace(
            project.repository_url,
            commit_sha,
            incident.id
        )

        context["git_information"] = collect_git_information(
            workspace_path,
            commit_sha
        )

        context["source_files"] = collect_source_files(
            workspace_path
        )

        if not context["source_files"]:
            context["collection_warnings"].append(
                "No relevant tracked source or configuration files "
                "were collected."
            )

    except (WorkspaceError, subprocess.TimeoutExpired) as error:
        context["collection_warnings"].append(
            f"Repository context could not be collected: {str(error)}"
        )

    finally:
        if workspace_path is not None:
            try:
                cleanup_workspace(workspace_path)
            except WorkspaceError as error:
                context["collection_warnings"].append(
                    f"Temporary workspace cleanup warning: {str(error)}"
                )

    return context
