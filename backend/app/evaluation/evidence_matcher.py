import re
from dataclasses import dataclass

from app.schemas.evaluation import EvidenceContext, EvidenceReference, PersistentEvidence


_WORD = re.compile(r"[^\W_]+(?:['’][^\W_]+)?", re.UNICODE)
_STOP_WORDS = frozenset(
    {
        "a", "an", "and", "are", "as", "at", "be", "been", "being", "but",
        "by", "did", "do", "does", "for", "from", "had", "has", "have", "he",
        "her", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
        "it", "its", "me", "my", "of", "on", "or", "our", "ours", "she",
        "so", "than", "that", "the", "their", "them", "they", "this", "those",
        "to", "too", "us", "was", "we", "were", "what", "when", "where",
        "which", "who", "why", "will", "with", "you", "your",
    }
)


@dataclass(frozen=True)
class EvidenceMatch:
    score: float
    reference: EvidenceReference


def content_tokens(text: str) -> set[str]:
    return {
        token.casefold()
        for token in _WORD.findall(text)
        if token.casefold() not in _STOP_WORDS
    }


def lexical_coverage(text: str, evidence_text: str) -> float | None:
    terms = content_tokens(text)
    if not terms:
        return None
    return len(terms & content_tokens(evidence_text)) / len(terms)


def match_evidence(
    text: str,
    retrieved_context: list[EvidenceContext],
    persistent_context: list[PersistentEvidence],
) -> list[EvidenceMatch]:
    matches: list[EvidenceMatch] = []
    for evidence in retrieved_context:
        score = lexical_coverage(text, evidence.content)
        if score is not None and score > 0:
            matches.append(
                EvidenceMatch(
                    score,
                    EvidenceReference(
                        source_type="retrieved",
                        source_id=evidence.source_id,
                        content=evidence.content,
                    ),
                )
            )
    for evidence in persistent_context:
        score = lexical_coverage(text, evidence.content)
        if score is not None and score > 0:
            matches.append(
                EvidenceMatch(
                    score,
                    EvidenceReference(
                        source_type="persistent",
                        source_id=evidence.source_id,
                        content=evidence.content,
                    ),
                )
            )
    return sorted(matches, key=lambda match: match.score, reverse=True)
