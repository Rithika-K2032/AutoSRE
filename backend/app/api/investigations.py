
import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import (
    Incident,
    Investigation,
    ActivityLog,
    ResearchResult,
)
from app.investigation.investigator import (
    collect_investigation_context,
)
from app.investigation.gemini_client import (
    generate_investigation,
)
from app.research.researcher import research_incident
from app.schemas.investigation import InvestigationAIResponse


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/incidents",
    tags=["AI Investigation"],
)


@router.post("/{incident_id}/investigate")
def investigate_incident(
    incident_id: str,
    db: Session = Depends(get_db),
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found",
        )

    # Step 1: Collect incident evidence.
    try:
        context = collect_investigation_context(
            db,
            incident_id,
        )

    except HTTPException:
        raise

    except ValueError as error:
        logger.exception("Investigation context error")
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception:
        logger.exception("Could not collect investigation context")
        raise HTTPException(
            status_code=500,
            detail="Could not collect incident investigation context",
        )

    # Step 2: Retrieve optional external research.
    # Research failure must never block Gemini.
    try:
        research_results = research_incident(context)

        if not isinstance(research_results, list):
            research_results = []

    except Exception:
        logger.exception(
            "External research failed. Continuing without research."
        )
        research_results = []

    # Step 3: Supply research to Gemini as supplementary context.
    context["external_research"] = research_results

    # Step 4: Generate AI investigation.
    try:
        raw_response, model_name = generate_investigation(context)

        ai_result = InvestigationAIResponse.model_validate_json(
            raw_response
        )

    except ValidationError:
        logger.exception("Invalid Gemini investigation response")
        raise HTTPException(
            status_code=502,
            detail="AI returned an invalid investigation response",
        )

    except ValueError as error:
        logger.exception("Investigation response error")
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception:
        logger.exception("AI investigation failed")
        raise HTTPException(
            status_code=502,
            detail="Investigation failed. Check backend logs.",
        )

    # Step 5: Save investigation and research.
    try:
        investigation = Investigation(
            incident_id=incident.id,
            summary=ai_result.summary,
            root_cause_hypotheses=ai_result.root_cause_hypotheses,
            affected_files=ai_result.affected_files,
            supporting_evidence=ai_result.supporting_evidence,
            recommended_repair=ai_result.recommended_repair,
            confidence=ai_result.confidence,
        )

        db.add(investigation)

        saved_sources = []

        for item in research_results:
            if not isinstance(item, dict):
                continue

            source_url = item.get("source_url")

            if (
                not isinstance(source_url, str)
                or not source_url.startswith("https://")
            ):
                continue

            research_record = ResearchResult(
                incident_id=incident.id,
                query=str(item.get("query") or ""),
                title=str(
                    item.get("title") or "Untitled reference"
                )[:500],
                source_url=source_url,
                source_name=str(
                    item.get("source_name") or ""
                )[:255],
                content=str(item.get("content") or ""),
            )

            db.add(research_record)

            saved_sources.append({
                "title": research_record.title,
                "url": research_record.source_url,
            })

        activity = ActivityLog(
            incident_id=incident.id,
            action="ai_investigation_completed",
            details=(
                f"AI investigation completed using model {model_name}. "
                f"Confidence: {ai_result.confidence}. "
                f"External research sources saved: {len(saved_sources)}."
            ),
        )

        db.add(activity)

        db.commit()
        db.refresh(investigation)

    except Exception:
        db.rollback()
        logger.exception("Could not save investigation and research")
        raise HTTPException(
            status_code=500,
            detail="Could not save investigation results",
        )

    # Step 6: Return investigation and research details.
    return {
        "message": "AI investigation completed successfully",
        "incident_id": incident.id,
        "investigation_id": investigation.id,
        "model": model_name,
        "summary": investigation.summary,
        "root_cause_hypotheses": investigation.root_cause_hypotheses,
        "affected_files": investigation.affected_files,
        "supporting_evidence": investigation.supporting_evidence,
        "recommended_repair": investigation.recommended_repair,
        "confidence": investigation.confidence,
        "root_cause_verified": False,
        "research_count": len(saved_sources),
        "research_sources": saved_sources,
    }
