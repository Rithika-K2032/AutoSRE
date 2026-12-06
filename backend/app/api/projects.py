
import uuid
import subprocess
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import Project
from app.github.client import GitHubClient, GitHubClientError
from app.github.repository import clone_repository, inspect_repository

router = APIRouter(prefix="/api/projects", tags=["Projects"])


class ConnectProjectRequest(BaseModel):
    repository_url: HttpUrl


@router.post("/connect")
def connect_project(
    request: ConnectProjectRequest,
    db: Session = Depends(get_db)
):
    repository_url = str(request.repository_url).rstrip("/")

    existing_project = (
        db.query(Project)
        .filter(Project.repository_url == repository_url)
        .first()
    )

    client = GitHubClient()

    try:
        repository = client.get_repository(repository_url)

        commit_sha = client.get_latest_commit(
            repository["full_name"].split("/")[0],
            repository["name"],
            repository["default_branch"]
        )

        if existing_project:
            project_id = existing_project.id
        else:
            project_id = str(uuid.uuid4())

        workspace_path = (
            Path(__file__).resolve().parents[2]
            / "workspaces"
            / project_id
        )

        if workspace_path.exists():
            repository_analysis = inspect_repository(workspace_path)
        else:
            clone_repository(
                repository_url,
                repository["default_branch"],
                project_id
            )
            repository_analysis = inspect_repository(workspace_path)

        if existing_project:
            project = existing_project
        else:
            project = Project(
                id=project_id,
                name=repository["name"],
                repository_url=repository_url
            )
            db.add(project)

        project.name = repository["name"]
        project.default_branch = repository["default_branch"]
        project.commit_sha = commit_sha
        project.language = repository_analysis["language"]
        project.framework = repository_analysis["framework"]
        project.status = "connected"

        db.commit()
        db.refresh(project)

        return {
            "message": "GitHub repository connected successfully",
            "project": {
                "id": project.id,
                "name": project.name,
                "repository_url": project.repository_url,
                "default_branch": project.default_branch,
                "commit_sha": project.commit_sha,
                "language": project.language,
                "framework": project.framework,
                "status": project.status
            },
            "repository_analysis": repository_analysis
        }

    except GitHubClientError as error:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Repository connection failed: {str(error)}"
        )


@router.get("")
def get_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).all()

    return [
        {
            "id": project.id,
            "name": project.name,
            "repository_url": project.repository_url,
            "default_branch": project.default_branch,
            "commit_sha": project.commit_sha,
            "language": project.language,
            "framework": project.framework,
            "status": project.status
        }
        for project in projects
    ]


@router.get("/{project_id}")
def get_project(
    project_id: str,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return {
        "id": project.id,
        "name": project.name,
        "repository_url": project.repository_url,
        "default_branch": project.default_branch,
        "commit_sha": project.commit_sha,
        "language": project.language,
        "framework": project.framework,
        "status": project.status
    }


@router.get("/{project_id}/health")
def project_health(
    project_id: str,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workspace_path = (
        Path(__file__).resolve().parents[2]
        / "workspaces"
        / project_id
    )

    repository_available = workspace_path.exists()

    current_commit = None

    if repository_available:
        try:
            result = subprocess.run(
                ["git", "-C", str(workspace_path), "rev-parse", "HEAD"],
                capture_output=True,
                text=True,
                check=True,
                timeout=15
            )
            current_commit = result.stdout.strip()
        except (subprocess.SubprocessError, FileNotFoundError):
            repository_available = False

    return {
        "project_id": project.id,
        "project_status": project.status,
        "repository_available": repository_available,
        "stored_commit_sha": project.commit_sha,
        "workspace_commit_sha": current_commit,
        "health": "healthy" if repository_available else "unavailable"
    }
