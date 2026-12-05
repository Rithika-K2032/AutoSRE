import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.db import Base

def new_id():
    return str(uuid.uuid4())

def now():
    return datetime.now(timezone.utc)

class Project(Base):
    __tablename__ = "projects"

    id = Column(String, primary_key=True, default=new_id)
    name = Column(String, nullable=False)
    repository_url = Column(String, nullable=False)
    language = Column(String)
    framework = Column(String)
    status = Column(String, default="connected")
    created_at = Column(DateTime(timezone=True), default=now)

    incidents = relationship("Incident", back_populates="project")

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, default=new_id)
    project_id = Column(String, ForeignKey("projects.id"))
    title = Column(String, nullable=False)
    error_message = Column(Text)
    status = Column(String, default="detected")
    root_cause = Column(Text)
    created_at = Column(DateTime(timezone=True), default=now)

    project = relationship("Project", back_populates="incidents")

class Repair(Base):
    __tablename__ = "repairs"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    patch = Column(Text)
    explanation = Column(Text)
    risk_level = Column(String)
    approval_status = Column(String, default="pending")
    status = Column(String, default="proposed")
    created_at = Column(DateTime(timezone=True), default=now)

class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    command = Column(String)
    success = Column(String)
    output = Column(Text)
    created_at = Column(DateTime(timezone=True), default=now)

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    action = Column(String)
    details = Column(Text)
    created_at = Column(DateTime(timezone=True), default=now)