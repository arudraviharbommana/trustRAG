export interface PipelineStage {
  id: string
  label: string
  detail: string
  group: string
}

export const pipelineStages: PipelineStage[] = [
  { id: 'upload', label: 'Document upload', detail: 'Documents enter the system through the upload interface.', group: 'Ingestion' },
  { id: 'extract', label: 'Text extraction', detail: 'Text and page-level metadata are extracted from source files.', group: 'Ingestion' },
  { id: 'clean', label: 'Cleaning', detail: 'Extracted text is normalized before it is split into chunks.', group: 'Ingestion' },
  { id: 'chunk', label: 'Chunking', detail: 'Text is segmented into passages that can be retrieved as evidence.', group: 'Preparation' },
  { id: 'embed', label: 'Embedding', detail: 'A configured embedding model can represent chunks for semantic search.', group: 'Preparation' },
  { id: 'store', label: 'Vector storage', detail: 'Embeddings and chunk metadata are stored for later retrieval.', group: 'Preparation' },
  { id: 'retrieve', label: 'Hybrid retrieval', detail: 'Semantic and keyword retrieval can be combined to find candidate evidence.', group: 'Retrieval' },
  { id: 'rerank', label: 'Reranking', detail: 'A reranker can order candidates by their relevance to the question.', group: 'Retrieval' },
  { id: 'context', label: 'Context construction', detail: 'Selected evidence is assembled into context for answer generation.', group: 'Generation' },
  { id: 'generate', label: 'LLM generation', detail: 'The configured language model generates an answer from the supplied context.', group: 'Generation' },
  { id: 'claims', label: 'Claim extraction', detail: 'Factual claims are identified in the generated answer.', group: 'Verification' },
  { id: 'evidence', label: 'Evidence matching', detail: 'Each claim is compared with retrieved source passages.', group: 'Verification' },
  { id: 'nli', label: 'NLI classification', detail: 'An NLI model may classify evidence as entailment, contradiction, or neutral.', group: 'Verification' },
  { id: 'trust', label: 'Trust score', detail: 'A trust report summarizes claim-level evidence and verification outcomes.', group: 'Verification' },
]
