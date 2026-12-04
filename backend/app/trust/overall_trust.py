from app.schemas.evaluation import EvidenceReference, TrustMetric


def evaluate_response_alignment(query: str, response: str) -> TrustMetric:
    from app.evaluation.evidence_matcher import content_tokens

    query_terms = content_tokens(query)
    if not query_terms:
        return TrustMetric(
            id="prompt_response_lexical_alignment",
            score=None,
            status="unavailable",
            criterion="Fraction of non-stopword query terms appearing in the response.",
            explanation="The query contains no scorable non-stopword terms.",
        )
    overlap = query_terms & content_tokens(response)
    score = len(overlap) / len(query_terms)
    return TrustMetric(
        id="prompt_response_lexical_alignment",
        score=score,
        status="heuristic",
        criterion="Fraction of non-stopword query terms appearing in the response.",
        explanation=(
            f"{round(score * 100)}% of query terms appear in the response. "
            "This does not assess intent, completeness, or answer quality."
        ),
    )


def evaluate_overall_trust(metrics: list[TrustMetric]) -> TrustMetric:
    available = [metric for metric in metrics if metric.score is not None]
    if not available:
        return TrustMetric(
            id="overall_alignment_heuristic",
            score=None,
            status="unavailable",
            criterion=(
                "Arithmetic mean of available context relevance, claim overlap, and "
                "prompt-response lexical alignment scores."
            ),
            explanation="No component alignment scores were available.",
        )

    score = sum(metric.score for metric in available if metric.score is not None) / len(available)
    evidence: list[EvidenceReference] = []
    seen: set[tuple[str, str | None, str]] = set()
    for metric in available:
        for reference in metric.evidence:
            key = (reference.source_type, reference.source_id, reference.content)
            if key not in seen:
                seen.add(key)
                evidence.append(reference)
    return TrustMetric(
        id="overall_alignment_heuristic",
        score=score,
        status="heuristic",
        criterion=(
            "Unweighted arithmetic mean of available context relevance, claim overlap, "
            "and prompt-response lexical alignment scores."
        ),
        explanation=(
            f"The available lexical alignment scores average {round(score * 100)}%. "
            "This uncalibrated aggregate is not a probability of truth or a factual trust score."
        ),
        evidence=evidence,
    )
