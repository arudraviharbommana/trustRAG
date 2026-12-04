import logging
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app import storage
from app.evaluation.evaluation_engine import evaluate as evaluate_response
from app.evaluation.input_validator import validate_persistent_sources
from app.schemas.evaluation import EvaluationRequest, EvaluationResponse

logger = logging.getLogger(__name__)
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


class DocumentResponse(BaseModel):
    id: str
    name: str
    fileType: str
    contentType: str | None
    sizeBytes: int
    uploadedAt: str
    status: str
    pages: int | None = None
    chunks: int | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    storage.initialize_storage()
    yield

app = FastAPI(
    title="TrustRAG API",
    description="AI-powered RAG Answer Validation System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "TrustRAG API is running",
        "status": "success"
    }

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "project": "TrustRAG"
    }


@app.get("/api/documents", response_model=list[DocumentResponse])
def get_documents():
    return storage.list_documents()


@app.post(
    "/api/documents",
    response_model=DocumentResponse,
    status_code=201,
)
@app.post(
    "/api/documents/upload",
    response_model=DocumentResponse,
    status_code=201,
    include_in_schema=False,
)
async def upload_document(file: UploadFile = File(...)):
    original_name = (file.filename or "upload").replace("\\", "/").rsplit("/", 1)[-1]
    if not original_name or original_name in {".", ".."}:
        raise HTTPException(status_code=400, detail="A valid filename is required.")

    document_id = uuid4().hex
    file_path = storage.DOCUMENTS_DIR / f"{document_id}.upload"
    size_bytes = 0
    saved = False
    try:
        with file_path.open("xb") as destination:
            while chunk := await file.read(1024 * 1024):
                size_bytes += len(chunk)
                if size_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds the {MAX_UPLOAD_BYTES // (1024 * 1024)} MiB upload limit.",
                    )
                destination.write(chunk)
        file_type = Path(original_name).suffix.removeprefix(".").upper() or "FILE"
        document = storage.create_document(
            document_id=document_id,
            name=original_name,
            file_type=file_type,
            content_type=file.content_type,
            size_bytes=size_bytes,
        )
        saved = True
        return document
    except (OSError, sqlite3.Error) as error:
        logger.exception("Could not save uploaded document")
        raise HTTPException(status_code=500, detail="Document upload could not be saved.") from error
    finally:
        if not saved:
            file_path.unlink(missing_ok=True)
        await file.close()


@app.delete("/api/documents/{document_id}", status_code=204)
def remove_document(document_id: str):
    if not storage.delete_document(document_id):
        raise HTTPException(status_code=404, detail="Document not found.")
    return None


@app.post("/api/evaluate", response_model=EvaluationResponse)
def evaluate_rag_response(request: EvaluationRequest):
    try:
        validate_persistent_sources(request)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return evaluate_response(request)