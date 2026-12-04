from app.schemas.evaluation import ClaimAssessment, HallucinationCandidate


def find_review_candidates(
    claims: list[ClaimAssessment],
) -> list[HallucinationCandidate]:
    return [
        HallucinationCandidate(
            claim_id=claim.claim_id,
            claim=claim.claim,
            reason=(
                "The claim has little lexical overlap with the supplied passages. "
                "Paraphrase, implicit support, or missing evidence can cause this result."
            ),
            evidence_match_score=claim.score or 0.0,
        )
        for claim in claims
        if claim.status == "no_lexical_match" and claim.score is not None
    ]
