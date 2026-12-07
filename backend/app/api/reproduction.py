
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.db import get_db
from app.models.models import (
    Incident,
    Project,
    Evidence,
    TestRun,
    ActivityLog
)
from app.testing.reproduction import reproduce_original_failure


router = APIRouter(
    prefix="/api/incidents",
    tags=["Incident Reproduction"]
)


@router.post("/{incident_id}/reproduce")
def reproduce_incident(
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

    project = (
        db.query(Project)
        .filter(Project.id == incident.project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Associated project not found"
        )

    # Atomically prevent duplicate reproduction requests.
    claimed = (
        db.query(Incident)
        .filter(
            Incident.id == incident_id,
            or_(
                Incident.reproduction_status.is_(None),
                Incident.reproduction_status != "IN_PROGRESS"
            )
        )
        .update(
            {"reproduction_status": "IN_PROGRESS"},
            synchronize_session=False
        )
    )

    if claimed != 1:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Reproduction is already in progress for this incident."
        )

    db.commit()
    db.refresh(incident)

    try:
        baseline = reproduce_original_failure(
            project,
            incident
        )

        incident.reproduction_status = baseline["result"]

        evidence = Evidence(
            incident_id=incident.id,
            evidence_type="baseline_reproduction",
            command=baseline["command"],
            exit_code=baseline["exit_code"],
            output=baseline["logs"],
            created_at=baseline["timestamp"]
        )

        test_run = TestRun(
            incident_id=incident.id,
            test_type="baseline_reproduction",
            command=baseline["command"],
            result=baseline["result"],
            exit_code=baseline["exit_code"],
            logs=baseline["logs"],
            created_at=baseline["timestamp"]
        )

        activity = ActivityLog(
            incident_id=incident.id,
            action="baseline_reproduction_completed",
            details=(
                f"Baseline reproduction result: {baseline['result']}. "
                f"Command: {baseline['command']}. "
                f"Exit code: {baseline['exit_code']}."
            ),
            created_at=baseline["timestamp"]
        )

        db.add(evidence)
        db.add(test_run)
        db.add(activity)

        db.commit()

        db.refresh(incident)
        db.refresh(evidence)
        db.refresh(test_run)
        db.refresh(activity)

    except Exception as error:
        db.rollback()

        # Release the in-progress status after a failed operation.
        try:
            db.query(Incident).filter(
                Incident.id == incident_id
            ).update(
                {"reproduction_status": "INCONCLUSIVE"},
                synchronize_session=False
            )
            db.commit()
        except Exception:
            db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Could not complete or save reproduction: "
                f"{str(error)}"
            )
        )

    return {
        "message": "Baseline reproduction completed",
        "incident_id": incident.id,
        "project_id": project.id,
        "repository_commit": incident.commit_sha or project.commit_sha,
        "reproduction_status": baseline["result"],
        "evidence_id": evidence.id,
        "test_run_id": test_run.id,
        "activity_id": activity.id,
        "command": baseline["command"],
        "exit_code": baseline["exit_code"],
        "execution_timestamp": baseline["timestamp"].isoformat(),
        "logs": baseline["logs"]
    }
