from pydantic import BaseModel, Field


class InvestigationAIResponse(BaseModel):
    summary: str = Field(min_length=1)

    root_cause_hypotheses: list[str]

    affected_files: list[str]

    supporting_evidence: list[str]

    recommended_repair: list[str]

    confidence: float = Field(ge=0.0, le=1.0)