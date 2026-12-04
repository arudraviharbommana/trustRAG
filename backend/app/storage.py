import logging
import os
import re
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator


APP_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("TRUSTRAG_DATA_DIR", APP_DIR.parent / "data"))
DOCUMENTS_DIR = DATA_DIR / "documents"
DATABASE_PATH = DATA_DIR / "trustrag.sqlite3"
logger = logging.getLogger(__name__)


@contextmanager
def _connect() -> Iterator[sqlite3.Connection]:
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def initialize_storage() -> None:
    DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)
    with _connect() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS documents (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                file_type TEXT NOT NULL,
                content_type TEXT,
                size_bytes INTEGER NOT NULL,
                uploaded_at TEXT NOT NULL
            )
            """
        )
        document_ids = {
            row["id"]
            for row in connection.execute("SELECT id FROM documents").fetchall()
        }

    for tombstone in DOCUMENTS_DIR.glob("*.upload.deleting"):
        document_id = tombstone.name.removesuffix(".upload.deleting")
        if not re.fullmatch(r"[a-f0-9]{32}", document_id):
            continue
        original = DOCUMENTS_DIR / f"{document_id}.upload"
        if document_id in document_ids and not original.exists():
            os.replace(tombstone, original)
        else:
            tombstone.unlink()


def create_document(
    document_id: str,
    name: str,
    file_type: str,
    content_type: str | None,
    size_bytes: int,
) -> dict[str, Any]:
    uploaded_at = datetime.now(timezone.utc).isoformat()
    with _connect() as connection:
        connection.execute(
            """
            INSERT INTO documents (id, name, file_type, content_type, size_bytes, uploaded_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (document_id, name, file_type, content_type, size_bytes, uploaded_at),
        )
    return {
        "id": document_id,
        "name": name,
        "fileType": file_type,
        "contentType": content_type,
        "sizeBytes": size_bytes,
        "uploadedAt": uploaded_at,
        "status": "uploaded",
        "pages": None,
        "chunks": None,
    }


def list_documents() -> list[dict[str, Any]]:
    with _connect() as connection:
        rows = connection.execute(
            """
            SELECT id, name, file_type, content_type, size_bytes, uploaded_at
            FROM documents
            ORDER BY uploaded_at DESC, id DESC
            """
        ).fetchall()
    return [
        {
            "id": row["id"],
            "name": row["name"],
            "fileType": row["file_type"],
            "contentType": row["content_type"],
            "sizeBytes": row["size_bytes"],
            "uploadedAt": row["uploaded_at"],
            "status": "uploaded",
            "pages": None,
            "chunks": None,
        }
        for row in rows
    ]


def document_exists(document_id: str) -> bool:
    with _connect() as connection:
        row = connection.execute(
            "SELECT 1 FROM documents WHERE id = ?", (document_id,)
        ).fetchone()
    return row is not None


def delete_document(document_id: str) -> bool:
    file_path = DOCUMENTS_DIR / f"{document_id}.upload"
    tombstone = DOCUMENTS_DIR / f"{document_id}.upload.deleting"
    staged = False
    try:
        with _connect() as connection:
            row = connection.execute(
                "SELECT id FROM documents WHERE id = ?", (document_id,)
            ).fetchone()
            if row is None:
                if tombstone.exists():
                    tombstone.unlink()
                    return True
                return False
            if file_path.exists():
                os.replace(file_path, tombstone)
                staged = True
            connection.execute("DELETE FROM documents WHERE id = ?", (document_id,))
    except (OSError, sqlite3.Error):
        if staged:
            try:
                os.replace(tombstone, file_path)
            except OSError:
                logger.exception("Could not restore a document after failed deletion")
        raise

    if staged:
        tombstone.unlink()
    return True
