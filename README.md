# TrustRAG: Implementation Status and System Documentation

**Last updated:** 2026-12-08

TrustRAG is a research-oriented system for evaluating whether a RAG-generated answer is
lexically aligned with a supplied query and supplied evidence passages. The current
implementation is an executable prototype: it is not yet a complete RAG generation,
retrieval, indexing, factuality, or mitigation system.

The repository contains a FastAPI backend, a React/TypeScript frontend, SQLite-backed
document metadata and original-file storage, a three-level evaluation pipeline, unit
tests, and a responsive two-workspace interface.

## 1. Project summary

TrustRAG currently enables a user to:

1. Upload a document to a persistent Knowledge Base.
2. List and search uploaded documents in the frontend.
3. Delete an uploaded document.
4. Supply an externally generated RAG response and its source evidence.
5. Optionally associate an evidence passage with an uploaded document.
6. Run an explainable lexical evaluation.
7. Inspect overall and claim-level scores, evidence references, review candidates,
   three-level findings, and method limitations.

The system evaluates existing responses. It does not currently answer a new question,
retrieve evidence, generate embeddings, chunk documents, call an LLM, or apply and
revalidate mitigation.

## 2. Current system architecture

```text
React + TypeScript + Vite
        |
        | REST / JSON and multipart upload
        v
FastAPI
        |
        +-- Document upload/list/delete
        |      |
        |      +-- SQLite metadata
        |      +-- Original files on disk
        |
        +-- Evaluation request
               |
               +-- Pydantic validation
               +-- Persistent source-ID validation
               +-- Claim extraction
               +-- Token-overlap evidence matching
               +-- Trust metrics
               +-- Three-level assessment
               +-- Unsupported-claim review candidates
```

### Backend stack

- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLite
- `python-multipart`
- Standard-library document storage and lexical processing

### Frontend stack

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Lucide React
- Custom responsive CSS
- React Three Fiber and Three.js dependencies are present, but no live 3D pipeline or
  embedding visualization is used by the current primary routes

## 3. Implemented frontend

The active application has two primary routes:

- `/evaluate` -- existing-response evaluation workspace
- `/knowledge-base` -- persistent document management workspace

Unknown routes redirect to `/evaluate`.

### 3.1 Application shell

The application shell provides:

- A collapsible desktop sidebar
- Mobile navigation with a backdrop and Escape-key close behavior
- Active-route navigation
- Backend health status:
  - checking
  - API connected
  - API offline
- Breadcrumb and page title
- Responsive page layout and footer

The shell checks `GET /api/health` on startup.

### 3.2 Evaluate workspace

The Evaluate page accepts:

- An original query
- An externally generated RAG response
- Retrieved context as a JSON array
- An optional persistent Knowledge Base document
- An optional explicit passage associated with that document
- Additional local file attachments as workspace metadata

Example retrieved context:

```json
[
  {
    "content": "The attendance requirement is 70 percent.",
    "source_id": "rag-source-1"
  }
]
```

The page validates that:

- The query and response are non-empty
- Retrieved context is a JSON array
- Retrieved-context items are objects with non-empty `content`
- Optional `source_id` values are strings
- A persistent passage cannot be submitted without selecting a document

After submission, the page displays:

- Overall heuristic alignment
- Source, context, claim, consistency, and overall metric details
- Three evaluation levels
- Per-claim status and score
- Matching evidence passages and source types
- Review candidates for low-overlap claims
- Explicit method limitations

The file attachments on this page are currently workspace metadata only. They are not
uploaded, parsed, chunked, indexed, or inserted into the evaluation evidence
automatically.

### 3.3 Knowledge Base workspace

The Knowledge Base page supports:

- Document upload by file picker or drag and drop
- Document listing
- File-name filtering
- Document refresh
- Document deletion with browser confirmation
- Loading, upload, success, and error states

The backend stores the original file under `backend/data/documents/`. The frontend
shows uploaded documents as persistent metadata and does not claim that parsing or
indexing has occurred.

The document record exposes status as `uploaded`; `pages` and `chunks` remain
`null`/unavailable because document processing is not implemented.

### 3.4 Integration boundaries

The frontend also contains service modules and legacy page sources for question
answering, history, validation reports, settings, pipeline exploration, evaluation
datasets, chunks, embeddings, and other research features. These are not active
application routes.

Several service methods intentionally reject operations with an integration-unavailable
error rather than fabricating results. Implemented frontend integration is limited to:

- Backend health
- Document list
- Document upload
- Document delete
- Evaluation submission

## 4. Implemented backend

### 4.1 Application startup

`FastAPI` is initialized with CORS for `http://localhost:5173`.

The application lifespan initializes storage:

- creates the configured data directory
- creates `documents/`
- creates the SQLite database
- creates the `documents` table
- processes any delete tombstones left by an interrupted deletion

The configurable storage location is `TRUSTRAG_DATA_DIR`. Its default is
`backend/data/`.

### 4.2 API routes

| Method | Route | Implemented behavior |
|---|---|---|
| `GET` | `/` | Returns API status and a success message |
| `GET` | `/api/health` | Returns backend health |
| `GET` | `/api/documents` | Lists document metadata |
| `POST` | `/api/documents` | Uploads and saves a document |
| `POST` | `/api/documents/upload` | Compatibility alias for document upload |
| `DELETE` | `/api/documents/{document_id}` | Deletes document metadata and staged file |
| `POST` | `/api/evaluate` | Validates and evaluates supplied evidence and response |

### 4.3 Document upload behavior

The upload route:

- derives a safe basename from the supplied filename
- generates a 32-character hexadecimal document ID
- streams the file in 1 MiB chunks
- rejects files larger than 50 MiB
- stores the original file as `{document_id}.upload`
- stores metadata in SQLite
- derives file type from the filename extension
- deletes the staged file if database creation fails
- closes the upload handle

If the client sends a malformed filename or no valid basename, the API returns
`400`.

### 4.4 SQLite storage

The `documents` table is:

```sql
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    content_type TEXT,
    size_bytes INTEGER NOT NULL,
    uploaded_at TEXT NOT NULL
);
```

Each document API record includes:

- `id`
- `name`
- `fileType`
- `contentType`
- `sizeBytes`
- `uploadedAt`
- `status`
- `pages`
- `chunks`

The status is currently `uploaded`. Page and chunk values are currently `null`.

### 4.5 Safe deletion and recovery

Document deletion uses a tombstone to reduce the risk of metadata/file inconsistency:

1. Verify that the document exists.
2. Rename `{id}.upload` to `{id}.upload.deleting`.
3. Delete the SQLite metadata record.
4. Remove the tombstone after the transaction succeeds.

If database or file operations fail, a staged original file is restored when possible.
On startup:

- A tombstone with matching metadata is restored to `{id}.upload`.
- A tombstone with no matching metadata is removed.
- Invalid tombstone names are ignored.

### 4.6 Evaluation request contract

An evaluation request contains:

- `query`: 1–8,000 characters
- `response`: 1–50,000 characters
- `retrieved_context`: up to 100 passages
- `persistent_context`: up to 100 passages associated with uploaded document IDs

Combined evidence is limited to 2 million characters.

`retrieved_context` items contain:

- `content`
- optional `source_id`

`persistent_context` items require:

- `content`
- `source_id`

Whitespace-only query and response text is rejected. Persistent `source_id` values must
match currently registered document metadata. Unknown IDs produce HTTP `422`.

### 4.7 Evaluation response contract

An evaluation response contains:

- A unique `evaluation_id`
- Echoed query and response
- The method name `token_overlap_heuristic`
- Trust metrics
- Three evaluation levels
- One assessment per extracted claim
- Potential low-overlap review candidates
- A limitations list

The response is fully structured Pydantic output and is suitable for the frontend,
tests, and future API clients.

## 5. Evaluation methodology

The evaluator is intentionally heuristic and explainable.

### 5.1 Claim extraction

Claims are extracted by splitting the response on:

- punctuation followed by whitespace
- newline characters

Leading list markers such as `-`, `*`, bullets, and numbered prefixes are removed.
This is sentence/list segmentation, not semantic or atomic claim extraction.

### 5.2 Tokenization

The evidence matcher:

- uses Unicode word matching
- removes a fixed English stop-word set
- case-folds tokens
- compares token sets

No stemming, embeddings, parsing, entailment, NLI model, or semantic representation is
used.

### 5.3 Lexical coverage

For a text and evidence passage:

```text
lexical coverage = shared non-stopword terms / non-stopword terms in text
```

The matcher:

- skips passages with no positive overlap
- sorts matching passages by descending coverage
- separates retrieved and persistent evidence in references
- retains up to three evidence passages per claim in the claim assessment

### 5.4 Trust metrics

The backend computes:

| Metric | Meaning |
|---|---|
| Source provenance | Always unavailable; no provenance or authority metadata |
| Prompt–content lexical relevance | Maximum query-term coverage in the best evidence passage |
| Claim evidence overlap | Mean coverage across claims with scorable evidence |
| Semantic consistency | Always unavailable; no entailment/contradiction model |
| Prompt–response alignment | Query-term coverage in the response |
| Overall alignment | Mean of currently available alignment metrics |

The overall score is an uncalibrated arithmetic mean and is not a probability of truth.
Source authority and semantic consistency are not estimated from lexical overlap.

### 5.5 Claim classifications

Claims are classified as:

- `lexical_match_candidate`: coverage is at least 70%
- `partial_lexical_match`: coverage is at least 30%
- `no_lexical_match`: an evidence context exists but no or low overlap was found
- `unverifiable`: no evidence exists or no scorable claim terms exist

Low-overlap claims are returned only as `potential_unsupported_claims`. The API
explicitly does not label them hallucinations.

### 5.6 Three evaluation levels

1. **Prompt–Content Alignment**
   - Best lexical relevance of the supplied query to supplied evidence
   - Source-trust availability

2. **Content–Response Grounding**
   - Sentence/list claim extraction
   - Per-claim lexical evidence overlap
   - Semantic consistency availability

3. **Prompt–Response Alignment**
   - Lexical overlap between query terms and response terms

## 6. Data and source boundaries

The system maintains two evidence concepts:

- **Retrieved evidence**: passages supplied by the caller's external RAG/retriever
- **Persistent evidence**: a passage explicitly supplied together with an uploaded
  document ID

The backend does not silently read, search, retrieve, or infer text from uploaded
files. A persistent document ID is accepted for persistent evidence only after database
validation, and the passage itself must still be supplied in the request.

This separation prevents the application from presenting document metadata as proof
of passage-level grounding.

## 7. Testing and verification

### Backend tests

The backend contains nine `unittest` tests covering:

- Explainable lexical evaluation
- Evidence references
- No-evidence behavior
- Low-overlap review candidates
- Retrieved versus persistent evidence
- Persistent document-ID validation
- Unknown persistent document rejection
- Document deletion
- Delete-tombstone recovery
- Stale-tombstone cleanup

Run:

```bash
cd backend
./venv/bin/python -m unittest discover -s tests -v
```

Verified result: **9 tests passing**.

### Frontend verification

Run:

```bash
cd frontend
npm run build
npm run lint
```

Verified result: **TypeScript and Vite production build succeeds**.

The frontend build bundles:

- Evaluate route
- Knowledge Base route
- Shared application shell
- Backend API service layer

## 8. Running locally

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

Set the frontend API origin when needed:

```env
VITE_API_BASE_URL=http://localhost:8000
```

The frontend default is already `http://localhost:8000`.

## 9. Repository structure

```text
backend/
  app/
    main.py                  FastAPI routes and application lifespan
    storage.py               SQLite and uploaded-file storage
    schemas/evaluation.py    Pydantic API contracts
    evaluation/
      claim_extractor.py     Sentence/list claim segmentation
      evidence_matcher.py    Unicode token and overlap matching
      evaluation_engine.py   Three-level evaluation orchestration
      input_validator.py     Persistent document-ID validation
    trust/
      source_trust.py
      context_trust.py
      claim_trust.py
      consistency_trust.py
      overall_trust.py
    detection/
      hallucination_detector.py
  tests/
frontend/
  src/
    App.tsx                  Active routes
    components/layout/       Application shell
    pages/                   Evaluate and Knowledge Base pages
    services/                API integration
    types/api.ts             Frontend API contracts
```

## 10. Explicit limitations

The current prototype does not implement:

- RAG question answering
- LLM response generation
- PDF, DOCX, TXT, or generic text extraction
- Document chunking
- Embeddings
- Vector storage
- Semantic or keyword retrieval
- Hybrid retrieval
- Cross-encoder reranking
- Claim entailment or contradiction detection
- NLI verification
- Source authority calculation
- Hallucination mitigation
- Mitigated-response regeneration
- RAG evaluation datasets or experiment runs
- Evaluation-result persistence
- Chat or conversation history
- Chat attachments or attachment persistence
- Conversation memory
- Authentication or multi-user isolation
- Streaming responses
- Production deployment configuration

The lexical results must not be described as factual truth, entailment, answer quality,
semantic relevance, source authority, or a calibrated trust probability.

## 11. Planned implementation areas

The next implementation phase should establish the core RAG and research pipeline:

1. Document extraction and chunking
2. Embedding generation
3. Vector storage and persistence
4. Hybrid lexical/semantic retrieval
5. Optional reranking
6. Grounded response generation behind the backend
7. Automatic claim extraction
8. NLI/entailment-based claim verification
9. Retrieval and evidence-sufficiency assessment
10. Mitigation strategies and revalidation
11. Evaluation/report persistence
12. Chat, history, attachments, and conversation memory
13. Authentication and user isolation if required
14. Tests for end-to-end retrieval and evaluation behavior

Implementation should preserve the important current boundary: document metadata,
conversation memory, chat attachments, and retrieved evidence should remain separate
from persistent Knowledge Base documents unless explicitly linked.