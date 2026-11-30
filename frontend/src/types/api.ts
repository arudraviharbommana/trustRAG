export interface BackendHealth {
  status: string
  project: string
}

export interface DocumentRecord {
  id: string
  name: string
  fileType: 'PDF' | 'DOCX' | 'PPTX'
  uploadedAt: string
  status: 'processing' | 'indexed' | 'failed'
  pages?: number
  chunks?: number
}

export interface KnowledgeChunk {
  id: string
  documentName: string
  text: string
  page?: number
  chunkIndex?: number
}

export interface EmbeddingPoint {
  id: string
  label: string
  position: [number, number, number]
  documentName?: string
  page?: number
  content?: string
}

export interface EmbeddingRelationship {
  sourceId: string
  targetId: string
}

export interface EmbeddingGraph {
  points: EmbeddingPoint[]
  relationships: EmbeddingRelationship[]
}

export type ClaimStatus = 'supported' | 'contradicted' | 'insufficient_evidence'

export interface EvidenceRecord {
  documentName: string
  page?: number
  text: string
}

export interface ClaimRecord {
  id: string
  text: string
  status: ClaimStatus
  confidence?: number
  supportingEvidence: EvidenceRecord[]
  contradictingEvidence: EvidenceRecord[]
}

export interface ValidationReport {
  id: string
  question: string
  answer: string
  trustScore?: number
  claims: ClaimRecord[]
  createdAt: string
}

export interface QueryRequest {
  question: string
  searchMode: 'semantic' | 'keyword' | 'hybrid'
  topK: number
  chunkSize: number
  chunkOverlap: number
  similarityThreshold: number
  reranking: boolean
  temperature?: number
  llmModel?: string
}

export interface EvaluationMetric {
  name: string
  value?: number
}
