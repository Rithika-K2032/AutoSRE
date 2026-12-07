
import subprocess
from pathlib import Path


RUNNER_IMAGE = "autosre-python-runner:1.0"

EXECUTION_TIMEOUT = 180

APPROVED_COMMANDS = {
    "python -m pytest -q": [
        "python",
        "-m",
        "pytest",
        "-q",
        "-p",
        "no:cacheprovider"
    ]
}


class DockerRunnerError(Exception):
    pass


def build_runner_image():
    backend_dir = Path(__file__).resolve().parents[2]
    dockerfile = backend_dir / "app" / "execution" / "Dockerfile.python"

    command = [
        "docker",
        "build",
        "--pull",
        "-f",
        str(dockerfile),
        "-t",
        RUNNER_IMAGE,
        str(backend_dir)
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=600
        )
    except FileNotFoundError:
        raise DockerRunnerError("Docker is not installed or unavailable.")
    except subprocess.TimeoutExpired:
        raise DockerRunnerError("Docker image build timed out.")

    if result.returncode != 0:
        raise DockerRunnerError(
            "Could not build the AutoSRE runner image: "
            + (result.stderr or result.stdout)[-3000:]
        )

    return result.stdout


def run_approved_command(workspace_path, command):
    if command not in APPROVED_COMMANDS:
        raise DockerRunnerError(
            "The requested test command is not approved."
        )

    workspace = Path(workspace_path).resolve()

    if not workspace.is_dir():
        raise DockerRunnerError("Reproduction workspace does not exist.")

    test_arguments = APPROVED_COMMANDS[command]

    docker_command = [
        "docker",
        "run",
        "--rm",
        "--network",
        "none",
        "--cpus",
        "1",
        "--memory",
        "768m",
        "--memory-swap",
        "768m",
        "--pids-limit",
        "128",
        "--read-only",
        "--tmpfs",
        "/tmp:rw,noexec,nosuid,size=128m",
        "--cap-drop",
        "ALL",
        "--security-opt",
        "no-new-privileges:true",
        "--mount",
        f"type=bind,source={workspace},target=/workspace",
        "--workdir",
        "/workspace",
        "-e",
        "PYTHONDONTWRITEBYTECODE=1",
        "-e",
        "PYTHONUNBUFFERED=1",
        "-e",
        "HOME=/tmp",
        RUNNER_IMAGE,
        *test_arguments
    ]

    try:
        result = subprocess.run(
            docker_command,
            capture_output=True,
            text=True,
            timeout=EXECUTION_TIMEOUT
        )

        return {
            "exit_code": result.returncode,
            "stdout": result.stdout[-15000:],
            "stderr": result.stderr[-15000:],
            "timed_out": False,
            "execution_error": None
        }

    except subprocess.TimeoutExpired as error:
        return {
            "exit_code": None,
            "stdout": str(error.stdout or "")[-15000:],
            "stderr": str(error.stderr or "")[-15000:],
            "timed_out": True,
            "execution_error": "Test execution exceeded the time limit."
        }

    except FileNotFoundError:
        raise DockerRunnerError("Docker executable was not found.")
