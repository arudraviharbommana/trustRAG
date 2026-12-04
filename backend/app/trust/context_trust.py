from app.evaluation.evidence_matcher import content_tokens, lexical_coverage, match_evidence
from app.schemas.evaluation import (
    EvidenceContext,
    PersistentEvidence,
    TrustMetric,
)


def evaluate_context_trust(
    query: str,
    retrieved_context: list[EvidenceContext],
    persistent_context: list[PersistentEvidence],
) -> TrustMetric:
    evidence_matches = match_evidence(query, retrieved_context, persistent_context)
    query_terms = content_tokens(query)
    if not evidence_matches or not query_terms:
        return TrustMetric(
            id="prompt_context_lexical_relevance",
            score=None,
            status="unavailable",
            criterion=(
                "Maximum fraction of non-stopword query terms appearing in one "
                "supplied evidence passage."
            ),
            explanation=(
                "No scorable query/evidence overlap is available; relevance cannot "
                "be assessed by this lexical heuristic."
            ),
        )

    best = evidence_matches[0]
    score = lexical_coverage(query, best.reference.content)
    return TrustMetric(
        id="prompt_context_lexical_relevance",
        score=score,
        status="heuristic",
        criterion=(
            "Fraction of non-stopword query terms appearing in the single best-"
            "matching supplied evidence passage."
        ),
        explanation=(
            f"{round(score * 100)}% of query terms occur in the best-matching "
            "passage. This is lexical overlap, not semantic relevance or evidence sufficiency."
        ),
        evidence=[best.reference],
    )
