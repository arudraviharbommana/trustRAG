from uuid import uuid4

from app.detection.hallucination_detector import find_review_candidates
from app.schemas.evaluation import (
    EvaluationLevel,
    EvaluationRequest,
    EvaluationResponse,
    TrustAssessment,
)
from app.trust.claim_trust import evaluate_claim_trust
from app.trust.consistency_trust import evaluate_consistency
from app.trust.context_trust import evaluate_context_trust
from app.trust.overall_trust import evaluate_overall_trust, evaluate_response_alignment
from app.trust.source_trust import evaluate_source_trust


def evaluate(request: EvaluationRequest) -> EvaluationResponse:
    source_trust = evaluate_source_trust(
        request.retrieved_context,
        request.persistent_context,
    )
    context_trust = evaluate_context_trust(
        request.query,
        request.retrieved_context,
        request.persistent_context,
    )
    claims, claim_trust = evaluate_claim_trust(
        request.response,
        request.retrieved_context,
        request.persistent_context,
    )
    consistency_trust = evaluate_consistency(
        request.retrieved_context,
        request.persistent_context,
    )
    response_alignment = evaluate_response_alignment(request.query, request.response)
    overall_trust = evaluate_overall_trust(
        [context_trust, claim_trust, response_alignment]
    )

    level_one_metrics = [source_trust, context_trust]
    level_two_metrics = [claim_trust, consistency_trust]
    level_three_metrics = [response_alignment]
    has_context = bool(request.retrieved_context or request.persistent_context)

    levels = [
        EvaluationLevel(
            level=1,
            name="Prompt–Content Alignment",
            status="heuristic" if context_trust.score is not None else "unavailable",
            findings=[
                "Evidence relevance uses lexical overlap only; evidence sufficiency is not determined.",
                source_trust.explanation,
            ],
            metrics=level_one_metrics,
        ),
        EvaluationLevel(
            level=2,
            name="Content–Response Grounding",
            status="heuristic" if claim_trust.score is not None else "unavailable",
            findings=[
                f"Extracted {len(claims)} response claim(s) using sentence segmentation.",
                (
                    "Low-overlap claims are flagged for human review, not classified as "
                    "hallucinations."
                    if has_context
                    else "No evidence was supplied; claim grounding is unavailable."
                ),
                consistency_trust.explanation,
            ],
            metrics=level_two_metrics,
        ),
        EvaluationLevel(
            level=3,
            name="Prompt–Response Alignment",
            status="heuristic" if response_alignment.score is not None else "unavailable",
            findings=[
                "Query term coverage is a lexical proxy and does not measure intent or completeness."
            ],
            metrics=level_three_metrics,
        ),
    ]

    return EvaluationResponse(
        evaluation_id=uuid4().hex,
        query=request.query,
        response=request.response,
        method="token_overlap_heuristic",
        trust_assessment=TrustAssessment(
            source_trust=source_trust,
            context_trust=context_trust,
            claim_trust=claim_trust,
            consistency_trust=consistency_trust,
            overall_trust=overall_trust,
        ),
        levels=levels,
        claims=claims,
        potential_unsupported_claims=find_review_candidates(claims),
        limitations=[
            "Token overlap does not determine entailment, factuality, contradiction, or source authority.",
            "Claims are extracted with sentence-boundary heuristics and may not be atomic.",
            "Persistent evidence is only evaluated when its passage content is explicitly supplied; documents are not silently read or retrieved.",
            "No response generation or mitigation is performed.",
        ],
    )
