
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlparse


BACKEND_DIR = Path(__file__).resolve().parents[2]
INCIDENT_WORKSPACE_DIR = BACKEND_DIR / "workspaces" / "incidents"


class WorkspaceError(Exception):
    pass


def validate_repository_url(repository_url):
    parsed = urlparse(repository_url)

    if (
        parsed.scheme != "https"
        or parsed.netloc.lower() != "github.com"
        or not re.fullmatch(
            r"/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/?",
            parsed.path
        )
    ):
        raise WorkspaceError(
            "Only valid HTTPS GitHub repository URLs are supported."
        )


def create_incident_workspace(
    repository_url,
    commit_sha,
    incident_id
):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", str(incident_id)):
        raise WorkspaceError("Invalid incident ID.")

    if not re.fullmatch(r"[0-9a-fA-F]{40}", str(commit_sha or "")):
        raise WorkspaceError("A valid 40-character commit SHA is required.")

    validate_repository_url(repository_url)

    INCIDENT_WORKSPACE_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    workspace_path = Path(
        tempfile.mkdtemp(
            prefix=f"{incident_id}_",
            dir=str(INCIDENT_WORKSPACE_DIR)
        )
    )

    try:
        clone_command = [
            "git",
            "clone",
            "--no-checkout",
            "--filter=blob:none",
            "--no-tags",
            repository_url,
            str(workspace_path)
        ]

        subprocess.run(
            clone_command,
            check=True,
            capture_output=True,
            text=True,
            timeout=180
        )

        fetch_command = [
            "git",
            "-C",
            str(workspace_path),
            "fetch",
            "--depth",
            "1",
            "origin",
            commit_sha
        ]

        subprocess.run(
            fetch_command,
            check=True,
            capture_output=True,
            text=True,
            timeout=180
        )

        checkout_command = [
            "git",
            "-C",
            str(workspace_path),
            "checkout",
            "--detach",
            "FETCH_HEAD"
        ]

        subprocess.run(
            checkout_command,
            check=True,
            capture_output=True,
            text=True,
            timeout=60
        )

        return workspace_path

    except subprocess.TimeoutExpired:
        cleanup_workspace(workspace_path)
        raise WorkspaceError("Repository preparation timed out.")

    except FileNotFoundError:
        cleanup_workspace(workspace_path)
        raise WorkspaceError("Git is not installed or unavailable.")

    except subprocess.CalledProcessError as error:
        cleanup_workspace(workspace_path)
        message = (error.stderr or str(error))[-2000:]
        raise WorkspaceError(
            f"Could not prepare the requested repository commit: {message}"
        )

    except Exception:
        cleanup_workspace(workspace_path)
        raise


def cleanup_workspace(workspace_path):
    path = Path(workspace_path).resolve()
    allowed_root = INCIDENT_WORKSPACE_DIR.resolve()

    if path.parent != allowed_root:
        raise WorkspaceError("Refusing to delete an unsafe workspace path.")

    if path.exists():
        shutil.rmtree(path, ignore_errors=True)
