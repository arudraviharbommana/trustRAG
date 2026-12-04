from app import storage
from app.schemas.evaluation import EvaluationRequest


def validate_persistent_sources(request: EvaluationRequest) -> None:
    missing_sources = sorted(
        {
            evidence.source_id
            for evidence in request.persistent_context
            if not storage.document_exists(evidence.source_id)
        }
    )
    if missing_sources:
        raise ValueError(
            "Persistent evidence references unknown document IDs: "
            + ", ".join(missing_sources)
        )
