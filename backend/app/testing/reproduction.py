
from datetime import datetime, timezone
from pathlib import Path

from app.execution.workspace import (
    create_incident_workspace,
    cleanup_workspace,
    WorkspaceError
)

from app.execution.docker_runner import (
    run_approved_command,
    DockerRunnerError
)


def identify_reproduction_command(workspace_path, language):
    root = Path(workspace_path)

    if str(language or "").lower() != "python":
        return None

    has_tests_directory = (root / "tests").is_dir()

    has_test_files = any(
        item.is_file() and (
            item.name.startswith("test_")
            or item.name.endswith("_test.py")
        )
        for item in root.iterdir()
    )

    if has_tests_directory or has_test_files:
        return "python -m pytest -q"

    return None


def classify_baseline(result):
    if result.get("timed_out"):
        return "INCONCLUSIVE"

    if result.get("execution_error"):
        return "INCONCLUSIVE"

    if result.get("exit_code") == 0:
        return "NOT_REPRODUCED"

    if result.get("exit_code") is None:
        return "INCONCLUSIVE"

    output = (
        str(result.get("stdout") or "")
        + "\n"
        + str(result.get("stderr") or "")
    ).lower()

    if " failed" in output or " error" in output:
        return "REPRODUCED"

    return "INCONCLUSIVE"


def reproduce_original_failure(project, incident):
    timestamp = datetime.now(timezone.utc)

    command = None
    workspace_path = None

    execution = {
        "exit_code": None,
        "stdout": "",
        "stderr": "",
        "timed_out": False,
        "execution_error": None
    }

    try:
        commit_sha = incident.commit_sha or project.commit_sha

        if not commit_sha:
            raise WorkspaceError(
                "Incident does not have a stored commit SHA."
            )

        workspace_path = create_incident_workspace(
            project.repository_url,
            commit_sha,
            incident.id
        )

        command = identify_reproduction_command(
            workspace_path,
            project.language
        )

        if not command:
            execution["execution_error"] = (
                "No supported Python test suite was found. "
                "The current reproduction runner supports approved "
                "Python pytest commands only."
            )
            status = "INCONCLUSIVE"

        else:
            execution = run_approved_command(
                workspace_path,
                command
            )

            status = classify_baseline(execution)

    except (WorkspaceError, DockerRunnerError) as error:
        execution["execution_error"] = str(error)
        status = "INCONCLUSIVE"

    except Exception as error:
        execution["execution_error"] = (
            f"Unexpected reproduction error: {str(error)}"
        )
        status = "INCONCLUSIVE"

    finally:
        if workspace_path is not None:
            try:
                cleanup_workspace(workspace_path)
            except Exception as error:
                execution["stderr"] += (
                    "\nWorkspace cleanup warning: " + str(error)
                )

    stdout = execution.get("stdout") or ""
    stderr = execution.get("stderr") or ""
    execution_error = execution.get("execution_error") or ""

    complete_output = (
        f"Execution timestamp: {timestamp.isoformat()}\n"
        f"Baseline result: {status}\n"
        f"Command: {command or 'Not selected'}\n"
        f"Exit code: {execution.get('exit_code')}\n\n"
        f"STANDARD OUTPUT:\n{stdout}\n\n"
        f"STANDARD ERROR:\n{stderr}\n\n"
        f"EXECUTION ERROR:\n{execution_error}"
    )

    return {
        "result": status,
        "command": command or "Not selected",
        "exit_code": execution.get("exit_code"),
        "logs": complete_output[-30000:],
        "timestamp": timestamp
    }
