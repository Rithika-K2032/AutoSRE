from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.models import Incident

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])

@router.get("")
def get_incidents(db: Session = Depends(get_db)):
    return db.query(Incident).all()

@router.get("/{incident_id}")
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(404, "Incident not found")

    return incident

@router.post("/demo")
def create_demo_incident(
    project_id: str,
    error_message: str,
    db: Session = Depends(get_db)
):
    incident = Incident(
        project_id=project_id,
        title="Demo application failure",
        error_message=error_message,
        status="detected"
    )

    db.add(incident)
    db.commit()
    db.refresh(incident)

    return incident