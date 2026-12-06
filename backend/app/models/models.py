
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    String,
    Text,
    DateTime,
    ForeignKey,
    Integer,
    Float,
    JSON,
)
from sqlalchemy.orm import relationship

from app.database.db import Base


def new_id():
    return str(uuid.uuid4())


def now():
    return datetime.now(timezone.utc)


# 1. PROJECT
class Project(Base):
    __tablename__ = "projects"

    id = Column(String, primary_key=True, default=new_id)
    name = Column(String, nullable=False)
    repository_url = Column(String, nullable=False)
    default_branch = Column(String, nullable=True)
    commit_sha = Column(String, nullable=True)
    language = Column(String, nullable=True)
    framework = Column(String, nullable=True)
    status = Column(String, default="connected")
    created_at = Column(DateTime(timezone=True), default=now)

    incidents = relationship("Incident", back_populates="project")


# 2. INCIDENT
class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, default=new_id)
    project_id = Column(String, ForeignKey("projects.id"))
    commit_sha = Column(String(40), nullable=True)
    title = Column(String, nullable=False)
    error_message = Column(Text)
    status = Column(String, default="detected")
    reproduction_status = Column(String, default="unknown")
    root_cause = Column(Text)
    created_at = Column(DateTime(timezone=True), default=now)

    project = relationship("Project", back_populates="incidents")
    investigations = relationship("Investigation", back_populates="incident")
    evidence_items = relationship("Evidence", back_populates="incident")
    repairs = relationship("Repair", back_populates="incident")
    test_runs = relationship("TestRun", back_populates="incident")
    activity_logs = relationship("ActivityLog", back_populates="incident")
    research_results = relationship(
        "ResearchResult",
        back_populates="incident"
    )


# 3. INVESTIGATION
class Investigation(Base):
    __tablename__ = "investigations"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(
        String,
        ForeignKey("incidents.id"),
        nullable=False
    )
    summary = Column(Text, nullable=True)
    root_cause_hypotheses = Column(JSON, nullable=True)
    affected_files = Column(JSON, nullable=True)
    supporting_evidence = Column(JSON, nullable=True)
    recommended_repair = Column(JSON, nullable=True)
    confidence = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="investigations")


# 4. EVIDENCE
class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"), nullable=False)
    evidence_type = Column(String, nullable=False)
    command = Column(Text, nullable=True)
    exit_code = Column(Integer, nullable=True)
    output = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="evidence_items")


# 5. REPAIR
class Repair(Base):
    __tablename__ = "repairs"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    patch = Column(Text, nullable=True)
    changed_files = Column(JSON, nullable=True)
    validation_status = Column(String, nullable=True)
    explanation = Column(Text)
    risk_level = Column(String)
    approval_status = Column(String, default="pending")
    status = Column(String, default="proposed")
    created_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="repairs")
    approvals = relationship("Approval", back_populates="repair")


# 6. TEST RUN
class TestRun(Base):
    __tablename__ = "test_runs"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"), nullable=False)
    repair_id = Column(String, ForeignKey("repairs.id"), nullable=True)
    test_type = Column(String, nullable=True)
    command = Column(Text, nullable=True)
    result = Column(String, nullable=True)
    exit_code = Column(Integer, nullable=True)
    logs = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="test_runs")
    repair = relationship("Repair")


# 7. APPROVAL
class Approval(Base):
    __tablename__ = "approvals"

    id = Column(String, primary_key=True, default=new_id)
    repair_id = Column(String, ForeignKey("repairs.id"), nullable=False)
    approval_status = Column(String, nullable=False, default="pending")
    created_at = Column(DateTime(timezone=True), default=now)

    repair = relationship("Repair", back_populates="approvals")


# 8. ACTIVITY LOG
class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    action = Column(String, nullable=False)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="activity_logs")


# 9. RESEARCH RESULTS
class ResearchResult(Base):
    __tablename__ = "research_results"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(
        String,
        ForeignKey("incidents.id"),
        nullable=False
    )
    query = Column(Text, nullable=False)
    title = Column(String(500), nullable=True)
    source_url = Column(Text, nullable=False)
    source_name = Column(String(255), nullable=True)
    content = Column(Text, nullable=True)
    retrieved_at = Column(DateTime(timezone=True), default=now)

    incident = relationship("Incident", back_populates="research_results")


# LEGACY COMPATIBILITY
class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(String, primary_key=True, default=new_id)
    incident_id = Column(String, ForeignKey("incidents.id"))
    command = Column(String)
    success = Column(String)
    output = Column(Text)
    created_at = Column(DateTime(timezone=True), default=now)
