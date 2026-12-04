import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app import storage


class DocumentStorageTests(unittest.TestCase):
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

    def tearDown(self):
        for patcher in reversed(self.patches):
            patcher.stop()
        self.temp_dir.cleanup()

    def test_delete_removes_document_metadata_and_file(self):
        document_id = "b" * 32
        storage.create_document(document_id, "paper.pdf", "PDF", "application/pdf", 4)
        file_path = storage.DOCUMENTS_DIR / f"{document_id}.upload"
        file_path.write_bytes(b"data")

        self.assertTrue(storage.delete_document(document_id))
        self.assertFalse(file_path.exists())
        self.assertFalse(storage.document_exists(document_id))

    def test_startup_restores_file_staged_before_database_delete(self):
        document_id = "c" * 32
        storage.create_document(document_id, "paper.pdf", "PDF", "application/pdf", 4)
        tombstone = storage.DOCUMENTS_DIR / f"{document_id}.upload.deleting"
        tombstone.write_bytes(b"data")

        storage.initialize_storage()

        self.assertTrue((storage.DOCUMENTS_DIR / f"{document_id}.upload").exists())
        self.assertFalse(tombstone.exists())

    def test_startup_removes_file_staged_after_database_delete(self):
        document_id = "d" * 32
        tombstone = storage.DOCUMENTS_DIR / f"{document_id}.upload.deleting"
        tombstone.write_bytes(b"data")

        storage.initialize_storage()

        self.assertFalse(tombstone.exists())


if __name__ == "__main__":
    unittest.main()
