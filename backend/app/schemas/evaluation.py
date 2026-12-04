from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class EvidenceContext(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    content: str = Field(min_length=1, max_length=50_000)
    source_id: str | None = Field(default=None, max_length=200)


class PersistentEvidence(EvidenceContext):
    source_id: str = Field(min_length=1, max_length=200)


class EvaluationRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    query: str = Field(min_length=1, max_length=8_000)
    response: str = Field(min_length=1, max_length=50_000)
    retrieved_context: list[EvidenceContext] = Field(default_factory=list, max_length=100)
    persistent_context: list[PersistentEvidence] = Field(default_factory=list, max_length=100)

    @field_validator("query", "response")
    @classmethod
    def reject_blank_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Text must contain non-whitespace characters.")
        return value.strip()

    @model_validator(mode="after")
    def limit_total_context_size(self):
        context_size = sum(
            len(item.content)
            for item in [*self.retrieved_context, *self.persistent_context]
        )
        if context_size > 2_000_000:
            raise ValueError("Combined evidence context cannot exceed 2,000,000 characters.")
        return self


class EvidenceReference(BaseModel):
    source_type: Literal["retrieved", "persistent"]
    source_id: str | None = None
    content: str


class TrustMetric(BaseModel):
    id: str
    score: float | None = Field(default=None, ge=0, le=1)
    status: Literal["heuristic", "unavailable"]
    criterion: str
    explanation: str
    evidence: list[EvidenceReference] = Field(default_factory=list)


class ClaimAssessment(BaseModel):
    claim_id: str
    claim: str
    status: Literal[
        "lexical_match_candidate",
        "partial_lexical_match",
        "no_lexical_match",
        "unverifiable",
    ]
    score: float | None = Field(default=None, ge=0, le=1)
    criterion: str
    explanation: str
    evidence: list[EvidenceReference] = Field(default_factory=list)


class EvaluationLevel(BaseModel):
    level: int
    name: str
    status: Literal["heuristic", "unavailable"]
    findings: list[str]
    metrics: list[TrustMetric]


class HallucinationCandidate(BaseModel):
    claim_id: str
    claim: str
    reason: str
    evidence_match_score: float


class TrustAssessment(BaseModel):
    source_trust: TrustMetric
    context_trust: TrustMetric
    claim_trust: TrustMetric
    consistency_trust: TrustMetric
    overall_trust: TrustMetric


class EvaluationResponse(BaseModel):
    evaluation_id: str
    query: str
    response: str
    method: Literal["token_overlap_heuristic"]
    trust_assessment: TrustAssessment
    levels: list[EvaluationLevel]
    claims: list[ClaimAssessment]
    potential_unsupported_claims: list[HallucinationCandidate]
    limitations: list[str]
