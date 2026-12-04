from app.schemas.evaluation import EvidenceContext, PersistentEvidence, TrustMetric


def evaluate_consistency(
    retrieved_context: list[EvidenceContext],
    persistent_context: list[PersistentEvidence],
) -> TrustMetric:
    has_evidence = bool(retrieved_context or persistent_context)
    explanation = (
        "A contradiction or entailment model is not configured; lexical matching "
        "cannot reliably determine semantic consistency."
        if has_evidence
        else "No evidence was supplied for consistency evaluation."
    )
    return TrustMetric(
        id="semantic_consistency",
        score=None,
        status="unavailable",
        criterion="Requires an entailment/contradiction evaluator over claims and evidence.",
        explanation=explanation,
    )
