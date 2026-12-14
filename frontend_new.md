For TrustRAG, the frontend should be a research-oriented hallucination detection interface, not a full-featured AI chatbot dashboard.

We should remove anything that doesn't help users understand:
1. What question was asked.
2. What evidence was retrieved.
3. Where hallucinations occurred.
4. How TrustRAG detected them.
5. What mitigation was applied.
6. Whether the final answer is trustworthy.
1. Frontend components to eliminate
Existing / proposed component	Decision
Generic AI dashboard	Remove
Analytics overview dashboard	Remove
Multiple dashboard cards	Remove
Chat history management	Remove from core UI
User profile and customization	Remove
General AI assistant features	Remove
Separate embedding configuration page	Remove
Separate vector DB management page	Remove
Complex Three.js animations	Remove
Unnecessary charts and statistics	Remove
Multiple settings pages	Remove
Document management dashboard	Simplify
RAG pipeline visualization	Retain, simplify
Hallucination detection results	Retain
Claim-level evidence verification	Retain
Mitigation results	Retain

Important: Document upload and knowledge-base persistence should remain, but as a simple supporting interface. Previously uploaded documents should remain available until deleted.
2. Final frontend structure
I recommend only two main navigation items and one evaluation workspace.
TrustRAG

Light theme


Evaluate

Primary

Main research workspace
- Enter a query.
- Run TrustRAG evaluation.
- View generated answer and validation results.
  
  Knowledge Base
  
  Supporting workspace
- Upload images of all formats like jpg, jpeg, pptx, PDF, DOCX, txt documents, coding files like .c, .cpp, .py, .java
- View uploaded documents and processing status.
- Delete documents.
- Preserve documents across sessions.

3. Evaluation workspace layout
This should be the main screen of the application.
TrustRAG / Evaluate
Enter your question
Ask a question based on your uploaded knowledge sources...

Knowledge sources: All active documents
Ready to evaluate

Run TrustRAG Evaluation


Evaluation results
TRUST ASSESSMENT
Supported
Illustrative result — actual status must come from validation.

Three-level validation
1. Prompt–Content Alignment
   Passed
   Retrieved evidence is relevant and sufficient.
2. Content–Response Grounding
   Passed
   Generated claims are supported by evidence.
3. Prompt–Response Alignment
   Passed
   Response addresses the requested question.

Claim-level verification
Claim	Evidence status
Claim 1	Supported
Claim 2	Partial
Claim 3	Contradicted

Illustrative layout, not actual evaluation output.

Mitigation report
- Detected issues
- Applied mitigation
- Regenerated response
- Final validation result

4. Ready-to-use frontend development prompt
Use this as the primary prompt for your frontend coding agent.
TrustRAG – Frontend Development Prompt
Project Overview
Build the frontend for TrustRAG: A Multi-Level Framework for Hallucination Detection and Mitigation in Retrieval-Augmented Generation (RAG) Systems.

TrustRAG is a research-oriented application that evaluates RAG-generated responses, detects hallucinations at multiple levels, and applies mitigation strategies to improve response trustworthiness.

The frontend must communicate the research workflow clearly. It must not look like a generic AI chatbot or analytics dashboard.
1. Technology Stack
- React
- TypeScript
- Vite
- Three.js (only where it adds meaningful functional value)
- Lucide icons
- CSS Modules or standard CSS
- FastAPI backend integration through REST APIs
Strict restrictions:
- Do NOT use Tailwind CSS.
- Do NOT use Docker.
- Do NOT implement a dark theme.
- Use a consistent light theme.
- Avoid unnecessary frontend libraries and dependencies.
2. Application Navigation
Keep navigation minimal.

Only two primary navigation items:
A. Evaluate
The primary workspace where users submit questions and evaluate RAG responses.
B. Knowledge Base
A supporting workspace for managing uploaded knowledge documents.

Do not create:
- General dashboard
- Analytics dashboard
- User profile dashboard
- Chat history dashboard
- Separate embedding configuration page
- Separate vector database configuration page
- Generic AI assistant page
- Unnecessary settings pages
3. Evaluate Workspace
This is the central application screen.
Input Section
Include:
- Question input area.
- Knowledge source selector.
- Run TrustRAG Evaluation button.
- Evaluation progress indicator.
Users should be able to submit questions against previously uploaded documents without uploading them again.
Evaluation Results
Display results in clearly separated sections.

A. Final Trust Assessment
- Overall validation status.
- Hallucination detection summary.
- Number of supported, partially supported, unsupported and contradicted claims.
- Clearly distinguish measured results from estimated or unavailable results.
B. Generated Response
- Display the original generated response.
- Display the mitigated response when regeneration or other mitigation occurs.
- Allow comparison between both responses.
C. Multi-Level Validation

Level 1: Prompt–Content Alignment
- Query analysis.
- Retrieval relevance.
- Evidence sufficiency.
- Retrieved context quality.
Level 2: Content–Response Grounding
- Claim extraction.
- Claim-to-evidence verification.
- Unsupported claim detection.
- Contradiction detection.
- Partial support detection.
Level 3: Prompt–Response Alignment
- Intent alignment.
- Answer completeness.
- Relevance to the original question.
- Identification of irrelevant or missing information.
Each level must display its status, findings and supporting evidence.

D. Claim-Level Verification

Display extracted claims in a structured list or table.

Each claim must show:
- Claim text.
- Verification status.
- Supporting evidence.
- Source document.
- Relevant evidence passage.
- Explanation for the verification outcome.
Use distinguishable visual states for supported, partially supported, unsupported and contradicted claims.

E. Mitigation Report

Display:
- Detected hallucination or failure.
- Identified cause.
- Applied mitigation strategy.
- Changes made to the response.
- Final validation status.
Possible mitigation strategies include query refinement, retrieval refinement, evidence-based regeneration, response qualification and abstention.
4. Knowledge Base
Create a simple document management interface.

Features:
- Upload PDF, DOCX and TXT files.
- Display uploaded documents.
- Show processing status.
- Show document metadata.
- Delete documents.
- Indicate whether documents are ready for retrieval.
Documents must persist across application sessions until explicitly deleted.

Do not build a complicated document analytics dashboard.
5. Design Requirements
Design a professional academic research application.

Visual direction:
- Clean white and light-grey surfaces.
- Subtle blue accents.
- Green for supported results.
- Amber for partial or uncertain results.
- Red for contradicted or unsupported results.
- Clear typography.
- Consistent spacing.
- Minimal borders and shadows.
- Responsive layout.
The interface should resemble a professional AI research and evaluation tool rather than a commercial chatbot.

Use Three.js only if a meaningful interactive representation of the three-level validation process is needed. Do not add decorative 3D animations.
6. Backend Integration
Prepare frontend API integration for the FastAPI backend.

Keep API communication separate from UI components using a dedicated service layer.

Handle:
- API loading states.
- Processing states.
- API errors.
- Missing evidence.
- Failed retrieval.
- Failed mitigation.
- Partial evaluation results.
Never hardcode evaluation results or fabricate hallucination scores.

All validation statuses, evidence, metrics and mitigation outcomes must come from actual backend responses.
7. Component Architecture
Keep the frontend component structure minimal and modular.

Suggested organization:

src/
- components/
  - layout/
  - evaluation/
  - validation/
  - evidence/
  - documents/
  - common/
- pages/
  - EvaluatePage.tsx
  - KnowledgeBasePage.tsx
- services/
  - api.ts
  - evaluationService.ts
  - documentService.ts
- types/
  - evaluation.ts
  - document.ts
- hooks/
- styles/
- App.tsx
- main.tsx
Avoid unnecessary abstractions and duplicate components.
8. Most Important Design Principle
Every frontend component must serve at least one of these objectives:
1. Hallucination prevention.
2. Hallucination detection.
3. Hallucination analysis.
4. Hallucination mitigation.
5. Evidence transparency.
6. Evaluation of RAG trustworthiness.
Remove anything that does not directly or indirectly support these objectives.
Expected Outcome
Deliver a clean, functional, research-oriented TrustRAG frontend with two main workspaces: Evaluate and Knowledge Base.

The Evaluate workspace must make the entire multi-level hallucination detection and mitigation process understandable and transparent to the user.

Prioritize functional correctness, research clarity and evidence traceability over decorative UI features.




5. One important implementation decision
Don't let the frontend independently calculate hallucination scores or decide whether a claim is supported.

That responsibility belongs to the backend validation pipeline. The frontend should visualize the actual findings and evidence returned by FastAPI.

Our priority now: build the Evaluate workspace first. Knowledge Base comes second. This keeps frontend development aligned with the original research objective.
