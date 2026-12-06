
import subprocess
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[2]
WORKSPACE_DIR = BACKEND_DIR / "workspaces"


def clone_repository(repository_url, branch, project_id):
    WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)

    destination = WORKSPACE_DIR / project_id

    if destination.exists():
        raise RuntimeError("Repository workspace already exists.")

    command = [
        "git",
        "clone",
        "--depth",
        "1",
        "--branch",
        branch,
        "--",
        repository_url,
        str(destination)
    ]

    try:
        subprocess.run(
            command,
            check=True,
            capture_output=True,
            text=True,
            timeout=180
        )

    except FileNotFoundError:
        raise RuntimeError("Git is not installed or not available in PATH.")

    except subprocess.CalledProcessError as error:
        raise RuntimeError(
            "Repository cloning failed: " + error.stderr[-1500:]
        )

    except subprocess.TimeoutExpired:
        raise RuntimeError("Repository cloning timed out.")

    return destination


def inspect_repository(repository_path):
    root = Path(repository_path)

    if not root.exists():
        raise RuntimeError("Repository directory does not exist.")

    files = []

    for item in root.rglob("*"):
        if not item.is_file():
            continue

        relative = item.relative_to(root)

        if any(part in {
            ".git", "node_modules", "venv", ".venv",
            "__pycache__", "dist", "build"
        } for part in relative.parts):
            continue

        files.append(relative.as_posix())

    files.sort()

    important_files = [
        "README.md",
        "package.json",
        "pyproject.toml",
        "requirements.txt",
        "Pipfile",
        "pom.xml",
        "build.gradle",
        "Cargo.toml",
        "go.mod",
        "composer.json",
        "Dockerfile",
        "docker-compose.yml",
        "pytest.ini",
        "tox.ini",
        "Makefile"
    ]

    found_config = [
        name for name in important_files
        if (root / name).is_file()
    ]

    language = "Unknown"
    framework = "Unknown"

    if (root / "package.json").exists():
        language = "JavaScript"

        try:
            import json
            package = json.loads(
                (root / "package.json").read_text(encoding="utf-8")
            )

            dependencies = {
                **package.get("dependencies", {}),
                **package.get("devDependencies", {})
            }

            if "react" in dependencies:
                framework = "React"
            elif "next" in dependencies:
                framework = "Next.js"
            elif "express" in dependencies:
                framework = "Express"
            elif "vue" in dependencies:
                framework = "Vue"

        except Exception:
            pass

    elif (
        (root / "pyproject.toml").exists()
        or (root / "requirements.txt").exists()
    ):
        language = "Python"

        config_text = ""

        for filename in ["pyproject.toml", "requirements.txt"]:
            file_path = root / filename

            if file_path.exists():
                config_text += file_path.read_text(
                    encoding="utf-8",
                    errors="ignore"
                ).lower()

        if "fastapi" in config_text:
            framework = "FastAPI"
        elif "django" in config_text:
            framework = "Django"
        elif "flask" in config_text:
            framework = "Flask"

    elif (root / "pom.xml").exists():
        language = "Java"
        framework = "Maven project"

    elif (root / "build.gradle").exists():
        language = "Java"
        framework = "Gradle project"

    elif (root / "Cargo.toml").exists():
        language = "Rust"

    elif (root / "go.mod").exists():
        language = "Go"

    test_commands = []

    if (root / "package.json").exists():
        test_commands.append("npm test")

    if (root / "pytest.ini").exists():
        test_commands.append("pytest")

    if (root / "pyproject.toml").exists():
        test_commands.append("pytest (if configured)")

    if (root / "pom.xml").exists():
        test_commands.append("mvn test")

    if (root / "build.gradle").exists():
        test_commands.append("./gradlew test")

    if (root / "Cargo.toml").exists():
        test_commands.append("cargo test")

    if (root / "go.mod").exists():
        test_commands.append("go test ./...")

    return {
        "file_count": len(files),
        "files": files[:200],
        "important_files": found_config,
        "language": language,
        "framework": framework,
        "test_commands": list(dict.fromkeys(test_commands))
    }
