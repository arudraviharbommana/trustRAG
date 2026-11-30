# TrustRAG frontend

Responsive React + TypeScript application for exploring evidence-grounded answers, document indexing, claim validation, and evaluation workflows.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the FastAPI origin. It defaults to `http://localhost:8000`. The existing backend currently implements `/` and `/api/health`; the UI uses `/api/health` to show connection status.

## Backend integration status

Axios configuration and integration boundaries live under `src/services/`. The document, chunk/embedding, query, validation, evaluation, history, and settings services currently throw an explicit integration-unavailable error because their endpoints and response contracts are not implemented in the backend. The UI displays empty states and errors instead of fabricating successful results. Add backend routes and response types centrally before enabling those operations.

The pipeline view is an architectural explanation, not live execution telemetry. Embedding visualizations display nodes only when the backend returns real coordinates. Provider credentials must remain backend-managed and are never collected or saved by this frontend.

## Checks

```bash
npm run build
npm run lint
```
