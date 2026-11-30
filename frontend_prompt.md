TrustRAG – Complete Frontend Development Prompt

Act as a senior frontend architect, UI/UX designer, and React + Three.js developer. Build a complete, production-quality frontend for TrustRAG – An AI-Powered RAG Answer Validation and Hallucination Detection System.

The frontend must be fully functional, responsive, modular, and ready for integration with an existing FastAPI backend.

1. Project Objective

TrustRAG is a research-oriented Retrieval-Augmented Generation (RAG) system that answers questions from uploaded documents and independently validates every generated factual claim against retrieved source evidence.

The application should provide transparency into:

Document processing.

Text chunking.

Embedding generation.

Semantic and keyword retrieval.

Hybrid search and reranking.

LLM answer generation.

Claim extraction.

Evidence matching.

Contradiction and hallucination detection.

Trust score calculation.

Evaluation metrics.

This is not a conventional chatbot dashboard. The central focus is explainable AI, evidence traceability, and answer reliability.

2. Mandatory Technology Stack

React.js

TypeScript

Vite

Three.js

React Three Fiber

React Three Drei

React Router DOM

Axios

Lucide React

Recharts

CSS3 / CSS Modules

Strict restrictions:

Do NOT use Tailwind CSS.

Do NOT use Docker.

Do NOT implement a dark theme.

Do NOT use unnecessary UI libraries.

Do NOT create static buttons without functionality.

Do NOT use fake backend responses as actual results.

Do NOT put the entire application in one component.

Use reusable components, custom CSS and proper TypeScript interfaces.

3. Design System

Create a sophisticated, clean, research-oriented light interface.

Visual direction:

Primary background: #F7F9FC

Main surfaces: #FFFFFF

Primary accent: #4263EB

Secondary accent: #6478D9

Primary text: #172033

Secondary text: #68758A

Borders: #E5EAF2

Success: #16845B

Warning: #D99128

Error: #D94B54

Design characteristics:

Minimal, professional SaaS interface.

White cards with subtle shadows.

Soft blue and indigo accents.

Rounded corners.

Clean typography.

Generous whitespace.

Subtle transitions.

Clear visual hierarchy.

Consistent spacing.

Responsive layouts.

Use a light theme throughout, including all Three.js scenes, graphs, charts and dialogs.

Avoid excessive gradients, glassmorphism, glowing effects and unnecessary animations.

4. Application Layout

Create a persistent sidebar, top navigation bar and main content area.

Sidebar navigation

Overview

Documents

Knowledge Base

Ask TrustRAG

Validation Reports

Pipeline Explorer

Evaluation Lab

History

Settings

Sidebar requirements:

TrustRAG logo and branding.

Active navigation indicator.

Collapsible sidebar.

Icons using Lucide React.

User profile section.

Responsive mobile navigation.

Top navigation

Include:

Current page title and breadcrumb.

Global document search.

Notifications.

User profile.

Document collection selector where applicable.

5. Page 1 – Overview Dashboard

Create an informative dashboard.

Display:

Total uploaded documents.

Total processed chunks.

Queries processed.

Average trust score.

Supported claims percentage.

Contradicted claims count.

Dashboard sections:

A. Statistics cards.

B. Recent query activity.

C. Recent uploaded documents.

D. Trust score trend chart.

E. Claim verification distribution chart.

F. Recent validation reports.

G. Quick actions:

Upload Document.

Ask a Question.

View Evaluations.

H. A Three.js visualization representing the TrustRAG processing architecture.

The dashboard must use actual backend data when available.

6. Page 2 – Document Management

Build a complete document management interface.

Features:

Drag-and-drop document upload.

Browse files.

Support PDF, DOCX and PPTX.

Upload progress indicator.

Processing status.

Document search.

File type filters.

Date sorting.

Delete document.

View document details.

Reprocess document.

Document table fields:

Document name.

File type.

Upload date.

Processing status.

Number of pages.

Number of chunks.

Actions.

Document detail view:

Document metadata.

Extracted text preview.

Chunk preview.

Page references.

Processing history.

Use real API calls for uploads and processing.

7. Page 3 – Knowledge Base

Build a knowledge base explorer.

Features:

View all indexed documents.

Browse document chunks.

Search chunks.

Filter by document.

Display chunk metadata.

View source page.

Show chunk content.

Add a Three.js embedding-space visualization.

Represent documents and their chunks as connected nodes in a 3D space.

Allow users to:

Rotate and zoom.

Select nodes.

Inspect selected chunk details.

Highlight relationships.

Use real embeddings when the backend exposes them. Do not fabricate semantic relationships.

8. Page 4 – Ask TrustRAG

This is the central user-facing workflow.

Create a clean question-answering workspace.

Layout:

LEFT:

Available document collections.

Selected documents.

Retrieval configuration.

Search mode selection.

CENTER:

Question input area.

Submit button.

Generated answer.

Source citations.

RIGHT:

Retrieval statistics.

Processing status.

Trust score.

Validation summary.

Allow users to configure:

Retrieval:

Semantic search.

BM25 keyword search.

Hybrid search.

Retrieval parameters:

Top-K.

Chunk size.

Chunk overlap.

Reranking toggle.

Similarity threshold.

LLM:

Gemini model selection where supported by backend.

Temperature where supported.

After submitting a question, show the processing stages:

Query received.

Query embedding generated.

Relevant chunks retrieved.

Reranking completed.

Context constructed.

Answer generated.

Claims extracted.

Claims verified.

Trust report generated.

Use real backend execution states rather than pretending every stage has completed.

9. Page 5 – Validation Reports

This is one of the most important pages.

Display a detailed report for every generated answer.

A. Answer overview:

Original question.

Generated answer.

Trust score.

Total claims.

Supported claims.

Contradicted claims.

Insufficient-evidence claims.

B. Claim-level verification.

Each claim should have:

Claim ID.

Claim text.

Verification status.

Confidence score.

Supporting evidence.

Contradicting evidence.

Source document.

Page number.

Use three clear status categories:

SUPPORTED – Green.

CONTRADICTED – Red.

INSUFFICIENT EVIDENCE – Amber.

C. Evidence comparison interface.

Create a side-by-side view:

LEFT: Generated claim.

RIGHT: Retrieved evidence.

Highlight relevant text.

D. Trust score visualization.

Use Recharts to display:

Supported claims percentage.

Contradicted claims percentage.

Unsupported claims percentage.

Evidence coverage.

Clearly distinguish confidence from trust score.

Allow users to expand individual claims and inspect their evidence.

10. Page 6 – Pipeline Explorer (Three.js)

Build an interactive 3D representation of the complete TrustRAG architecture.

Represent the following as connected nodes:

Document Upload
→ Extraction
→ Cleaning
→ Chunking
→ Embedding
→ Vector Storage
→ Hybrid Retrieval
→ Reranking
→ Context Construction
→ LLM Generation
→ Claim Extraction
→ Evidence Verification
→ NLI Classification
→ Trust Score

Requirements:

React Three Fiber.

Three.js.

React Three Drei.

Light-colored scene.

White or very light background.

Clearly visible nodes.

Connected directional paths.

Node selection.

Zoom and orbit controls.

Hover labels.

Information panel for selected nodes.

Add a 2D alternative for accessibility.

The visualization should explain the actual architecture, not simply be decorative.

11. Page 7 – Evaluation Lab

Create a research experimentation dashboard.

Allow users to compare:

Retrieval configurations:

Dense retrieval.

BM25.

Hybrid retrieval.

Hybrid + reranking.

Embedding models:

BGE.

Other backend-supported models.

Evaluation metrics:

Faithfulness.

Answer relevancy.

Context precision.

Context recall.

Hallucination rate.

Evidence coverage.

Features:

Select evaluation dataset.

Configure experiment.

Start evaluation.

Display progress.

Compare experiment results.

Visualize metrics using Recharts.

Export reports as CSV or JSON.

Do not fabricate evaluation scores. Display unavailable values as unavailable.

12. Page 8 – History

Display:

Previous questions.

Generated answers.

Trust scores.

Query timestamps.

Validation statuses.

Features:

Search history.

Filter by date.

Filter by validation status.

Open previous report.

Delete history records where supported.

13. Page 9 – Settings

Create settings sections for:

A. General settings.

B. LLM configuration.

C. Embedding configuration.

D. Retrieval configuration.

E. Validation configuration.

F. API configuration.

G. Account settings.

API keys must never be exposed in frontend source code or local storage. Sensitive provider configuration must be handled by the backend.

14. Frontend–Backend Integration

Backend base URL:

http://localhost:8000

Use Axios with a centralized API service.

Organize API services into:

documentService

queryService

validationService

evaluationService

historyService

settingsService

Use environment variables:

VITE_API_BASE_URL=http://localhost:8000

Create proper:

TypeScript interfaces.

API request types.

API response types.

Loading states.

Error handling.

Empty states.

Retry mechanisms.

IMPORTANT:

Do not assume endpoint names or response schemas that the backend has not implemented.

Keep API contracts centralized and clearly documented. Where an endpoint does not exist yet, create a clearly identified integration placeholder rather than returning fake successful data.

15. Component Architecture

Use this frontend structure:

src/
├── components/
│   ├── common/
│   ├── layout/
│   ├── dashboard/
│   ├── documents/
│   ├── knowledge/
│   ├── query/
│   ├── validation/
│   ├── evaluation/
│   └── visualization/
│
├── pages/
│   ├── Dashboard.tsx
│   ├── Documents.tsx
│   ├── KnowledgeBase.tsx
│   ├── AskTrustRAG.tsx
│   ├── ValidationReports.tsx
│   ├── PipelineExplorer.tsx
│   ├── EvaluationLab.tsx
│   ├── History.tsx
│   └── Settings.tsx
│
├── three/
│   ├── PipelineScene.tsx
│   ├── EvidenceGraph.tsx
│   └── EmbeddingScene.tsx
│
├── services/
│   ├── api.ts
│   ├── documentService.ts
│   ├── queryService.ts
│   ├── validationService.ts
│   └── evaluationService.ts
│
├── hooks/
├── contexts/
├── types/
├── styles/
├── utils/
├── App.tsx
└── main.tsx

16. Functional Requirements

Every page must be navigable.

Every button must have a defined action.

Every form must validate inputs.

Every table must support appropriate loading, empty and error states.

All charts must use structured data.

All Three.js scenes must support interaction.

Use reusable components and avoid code duplication.

Do not create multiple versions of the same dashboard.

Do not use hardcoded metrics as real application results.

17. Implementation Strategy

Build in the following order:

Application layout and routing.

Design system and reusable components.

Overview dashboard.

Document management.

Knowledge base.

Ask TrustRAG workflow.

Validation reports.

Three.js pipeline explorer.

Evaluation lab.

History and settings.

Backend integration and testing.

First establish the complete frontend structure and navigation, then implement each page with working interactions.

Final Objective

Deliver a polished, research-grade TrustRAG frontend that clearly demonstrates how RAG answers are generated, validated, and evaluated.

The final application should feel like a professional AI research platform, not a generic chatbot or admin dashboard.

Maintain a consistent light theme across the entire application.