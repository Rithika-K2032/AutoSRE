
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import Incident, Project, ActivityLog
from app.detection.detector import detect_failure

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


class IncidentRequest(BaseModel):
    project_id: str
    event_type: str = "application_error"
    title: Optional[str] = None
    error_message: Optional[str] = None
    message: Optional[str] = None
    stack_trace: Optional[str] = None
    logs: Optional[str] = None
    output: Optional[str] = None
    command: Optional[str] = None
    exit_code: Optional[int] = None
    health_status: Optional[str] = None
    success: Optional[bool] = None


def create_incident_record(project_id, failure, db):
    project = (
        db.query(Project)
        .filter(Project.id == project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    incident = Incident(
        project_id=project_id,
        commit_sha=project.commit_sha,
        title=failure["title"],
        error_message=failure["error_message"],
        status="detected",
        reproduction_status="not_started"
    )

    db.add(incident)
    db.flush()

    activity = ActivityLog(
        incident_id=incident.id,
        action="incident_detected",
        details=(
            f"Incident detected from source: {failure['source']}"
        )
    )

    db.add(activity)
    db.commit()
    db.refresh(incident)

    return incident


def incident_response(incident):
    return {
        "id": incident.id,
        "project_id": incident.project_id,
        "commit_sha": incident.commit_sha,
        "title": incident.title,
        "error_message": incident.error_message,
        "status": incident.status,
        "reproduction_status": incident.reproduction_status,
        "root_cause": incident.root_cause,
        "created_at": incident.created_at
    }


@router.post("/demo")
def create_demo_incident(
    project_id: str,
    db: Session = Depends(get_db)
):
    demo_data = {
        "event_type": "application_error",
        "title": "Demo application failure",
        "error_message": (
            "Demo error: application returned an unexpected exception."
        )
    }

    failure = detect_failure(demo_data)

    incident = create_incident_record(
        project_id,
        failure,
        db
    )

    return {
        "message": "Demo incident created successfully",
        "incident": incident_response(incident)
    }


@router.post("")
def create_incident(
    request: IncidentRequest,
    db: Session = Depends(get_db)
):
    failure = detect_failure(
        request.model_dump(exclude_none=True)
    )

    if not failure:
        raise HTTPException(
            status_code=400,
            detail="No supported failure detected in the submitted data"
        )

    incident = create_incident_record(
        request.project_id,
        failure,
        db
    )

    return {
        "message": "Incident detected and recorded successfully",
        "incident": incident_response(incident)
    }


@router.get("")
def get_incidents(
    project_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Incident)

    if project_id:
        query = query.filter(Incident.project_id == project_id)

    incidents = query.order_by(
        Incident.created_at.desc()
    ).all()

    return [
        incident_response(item)
        for item in incidents
    ]


@router.get("/{incident_id}")
def get_incident(
    incident_id: str,
    db: Session = Depends(get_db)
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return incident_response(incident)


@router.get("/{incident_id}/history")
def get_incident_history(
    incident_id: str,
    db: Session = Depends(get_db)
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.incident_id == incident_id)
        .order_by(ActivityLog.created_at.asc())
        .all()
    )

    return {
        "incident_id": incident_id,
        "history": [
            {
                "id": log.id,
                "action": log.action,
                "details": log.details,
                "created_at": log.created_at
            }
            for log in logs
        ]
    }
