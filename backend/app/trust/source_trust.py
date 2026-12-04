from app.schemas.evaluation import EvidenceContext, PersistentEvidence, TrustMetric


def evaluate_source_trust(
    retrieved_context: list[EvidenceContext],
    persistent_context: list[PersistentEvidence],
) -> TrustMetric:
    if not retrieved_context and not persistent_context:
        explanation = "No evidence source metadata was supplied."
    else:
        explanation = (
            "Source identity may be present, but provenance and authority metadata "
            "are not available to this evaluator."
        )
    return TrustMetric(
        id="source_provenance",
        score=None,
        status="unavailable",
        criterion="A source trust score requires verifiable provenance or authority metadata.",
        explanation=explanation,
    )
