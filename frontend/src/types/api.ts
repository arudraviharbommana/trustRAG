export interface BackendHealth {
  status: string
  project: string
}

export interface DocumentRecord {
  id: string
  name: string
  fileType: string
  uploadedAt: string
  status: 'uploaded' | 'processing' | 'indexed' | 'failed'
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

export type ClaimStatus =
  | 'supported'
  | 'partial'
  | 'partially_supported'
  | 'unsupported'
  | 'contradicted'
  | 'insufficient_evidence'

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
  originalAnswer?: string
  mitigatedAnswer?: string
  overallStatus?: 'supported' | 'partial' | 'unsupported' | 'contradicted' | 'unavailable'
  hallucinationSummary?: string
  claimCounts?: {
    supported: number
    partial: number
    unsupported: number
    contradicted: number
  }
  validationLevels?: ValidationLevel[]
  mitigations?: MitigationRecord[]
}

export interface ValidationLevel {
  id: number
  name: string
  status?: 'passed' | 'partial' | 'failed' | 'unavailable'
  summary?: string
  findings?: string[]
  evidence?: EvidenceRecord[]
}

export interface MitigationRecord {
  detectedIssue: string
  identifiedCause?: string
  appliedStrategy?: string
  changesMade?: string
  finalStatus?: 'supported' | 'partial' | 'unsupported' | 'contradicted' | 'unavailable'
}

export interface QueryRequest {
  question: string
  sourceDocumentId?: string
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

export interface EvaluationEvidence {
  content: string
  source_id?: string
}

export interface PersistentEvaluationEvidence extends EvaluationEvidence {
  source_id: string
}

export interface EvaluationRequest {
  query: string
  response: string
  retrieved_context: EvaluationEvidence[]
  persistent_context: PersistentEvaluationEvidence[]
}

export interface TrustMetric {
  id: string
  score: number | null
  status: 'heuristic' | 'unavailable'
  criterion: string
  explanation: string
  evidence: Array<EvaluationEvidence & { source_type: 'retrieved' | 'persistent' }>
}

export interface EvaluationClaim {
  claim_id: string
  claim: string
  status: 'lexical_match_candidate' | 'partial_lexical_match' | 'no_lexical_match' | 'unverifiable'
  score: number | null
  criterion: string
  explanation: string
  evidence: Array<EvaluationEvidence & { source_type: 'retrieved' | 'persistent' }>
}

export interface EvaluationLevel {
  level: number
  name: string
  status: 'heuristic' | 'unavailable'
  findings: string[]
  metrics: TrustMetric[]
}

export interface EvaluationResponse {
  evaluation_id: string
  query: string
  response: string
  method: 'token_overlap_heuristic'
  trust_assessment: {
    source_trust: TrustMetric
    context_trust: TrustMetric
    claim_trust: TrustMetric
    consistency_trust: TrustMetric
    overall_trust: TrustMetric
  }
  levels: EvaluationLevel[]
  claims: EvaluationClaim[]
  potential_unsupported_claims: Array<{
    claim_id: string
    claim: string
    reason: string
    evidence_match_score: number
  }>
  limitations: string[]
}
