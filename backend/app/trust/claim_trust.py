from app.evaluation.claim_extractor import extract_claims
from app.evaluation.evidence_matcher import EvidenceMatch, content_tokens, match_evidence
from app.schemas.evaluation import (
    ClaimAssessment,
    EvidenceContext,
    PersistentEvidence,
    TrustMetric,
)

_MATCH_THRESHOLD = 0.7
_PARTIAL_THRESHOLD = 0.3


def evaluate_claim_trust(
    response: str,
    retrieved_context: list[EvidenceContext],
    persistent_context: list[PersistentEvidence],
) -> tuple[list[ClaimAssessment], TrustMetric]:
    claim_assessments: list[ClaimAssessment] = []
    matched_scores: list[float] = []

    for index, claim in enumerate(extract_claims(response), start=1):
        matches = match_evidence(claim, retrieved_context, persistent_context)
        best: EvidenceMatch | None = matches[0] if matches else None
        if best is None:
            has_context = bool(retrieved_context or persistent_context)
            has_claim_terms = bool(content_tokens(claim))
            if has_context and has_claim_terms:
                status = "no_lexical_match"
                score = 0.0
                matched_scores.append(score)
                explanation = (
                    "No non-stopword claim terms appear in the supplied passages. "
                    "This is a review candidate, not a hallucination finding."
                )
            else:
                status = "unverifiable"
                score = None
                explanation = (
                    "No supplied evidence is available, so claim overlap cannot be scored. "
                    "This does not establish that the claim is false."
                )
        else:
            score = best.score
            matched_scores.append(score)
            if score >= _MATCH_THRESHOLD:
                status = "lexical_match_candidate"
                explanation = (
                    f"{round(score * 100)}% of claim terms appear in the best-matching "
                    "passage; lexical overlap alone cannot verify factual support."
                )
            elif score >= _PARTIAL_THRESHOLD:
                status = "partial_lexical_match"
                explanation = (
                    f"{round(score * 100)}% of claim terms appear in the best-matching "
                    "passage; semantic support remains unverified."
                )
            else:
                status = "no_lexical_match"
                explanation = (
                    f"Only {round(score * 100)}% of claim terms appear in the best-matching "
                    "passage; this is a review candidate, not a hallucination finding."
                )

        claim_assessments.append(
            ClaimAssessment(
                claim_id=f"claim-{index}",
                claim=claim,
                status=status,
                score=score,
                criterion=(
                    "Intersection of non-stopword claim terms with a single supplied "
                    "evidence passage, divided by the number of claim terms."
                ),
                explanation=explanation,
                evidence=[match.reference for match in matches[:3]],
            )
        )

    if not matched_scores:
        aggregate = TrustMetric(
            id="claim_evidence_lexical_overlap",
            score=None,
            status="unavailable",
            criterion="Arithmetic mean of scorable per-claim lexical coverage values.",
            explanation="No claims had scorable overlap with supplied evidence.",
        )
    else:
        score = sum(matched_scores) / len(matched_scores)
        aggregate = TrustMetric(
            id="claim_evidence_lexical_overlap",
            score=score,
            status="heuristic",
            criterion="Arithmetic mean of scorable per-claim lexical coverage values.",
            explanation=(
                f"The mean lexical coverage across {len(matched_scores)} scorable "
                "claims is "
                f"{round(score * 100)}%. It is not a factuality or entailment score."
            ),
            evidence=[
                reference
                for claim in claim_assessments
                for reference in claim.evidence[:1]
            ],
        )
    return claim_assessments, aggregate
