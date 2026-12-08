# TrustRAG frontend

Responsive React + TypeScript frontend for TrustRAG's document management and
existing-response evaluation workflows.

## Active routes

- `/evaluate` - submit a query, response, retrieved passages, and optional persistent
  evidence for heuristic evaluation
- `/knowledge-base` - upload, list, search, refresh, and delete documents

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the FastAPI origin. It defaults to
`http://localhost:8000`.

## Backend integration status

Axios configuration and integration boundaries live under `src/services/`.

The implemented integrations are:

- `GET /api/health`
- `GET /api/documents`
- `POST /api/documents/upload`
- `DELETE /api/documents/{id}`
- `POST /api/evaluate`

Question answering, history, settings, validation reports, chunks, embeddings,
reprocessing, evaluation datasets, and evaluation runs remain integration boundaries
and return explicit unavailable errors. The UI does not present them as successful
backend results.

Evaluate-page file attachments are local workspace selections. They are not uploaded
or added to evidence automatically.

## Checks

```bash
npm run build
npm run lint
```
