import re


_CLAIM_SEPARATOR = re.compile(r"(?<=[.!?])\s+|\n+")
_LIST_PREFIX = re.compile(r"^\s*(?:[-*•]|\d+[.)])\s*")


def extract_claims(response: str) -> list[str]:
    claims = []
    for segment in _CLAIM_SEPARATOR.split(response.strip()):
        claim = _LIST_PREFIX.sub("", segment).strip()
        if claim:
            claims.append(claim)
    return claims
