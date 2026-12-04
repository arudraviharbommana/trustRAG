import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app import storage
from app.evaluation.input_validator import validate_persistent_sources
from app.schemas.evaluation import EvaluationRequest, PersistentEvidence


class PersistentEvidenceValidationTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        data_dir = Path(self.temp_dir.name)
        self.patches = [
            patch.object(storage, "DATA_DIR", data_dir),
            patch.object(storage, "DOCUMENTS_DIR", data_dir / "documents"),
            patch.object(storage, "DATABASE_PATH", data_dir / "trustrag.sqlite3"),
        ]
        for patcher in self.patches:
            patcher.start()
        storage.initialize_storage()
        storage.create_document("a" * 32, "policy.txt", "TXT", "text/plain", 10)

    def tearDown(self):
        for patcher in reversed(self.patches):
            patcher.stop()
        self.temp_dir.cleanup()

    def test_accepts_selected_persistent_document(self):
        request = EvaluationRequest(
            query="What is the requirement?",
            response="The requirement is stated.",
            persistent_context=[
                PersistentEvidence(
                    source_id="a" * 32,
                    content="The requirement is stated.",
                )
            ],
        )

        validate_persistent_sources(request)

    def test_rejects_unknown_persistent_document(self):
        request = EvaluationRequest(
            query="What is the requirement?",
            response="The requirement is stated.",
            persistent_context=[
                PersistentEvidence(
                    source_id="missing-document",
                    content="The requirement is stated.",
                )
            ],
        )

        with self.assertRaisesRegex(ValueError, "missing-document"):
            validate_persistent_sources(request)


if __name__ == "__main__":
    unittest.main()
