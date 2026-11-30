import { unavailable } from './api'
import type { DocumentRecord, EmbeddingGraph, KnowledgeChunk } from '../types/api'

export const documentService = {
  list: () => unavailable<DocumentRecord[]>('Document listing'),
  upload: (file: File) => {
    void file
    return unavailable<DocumentRecord>('Document upload')
  },
  remove: (id: string) => {
    void id
    return unavailable<void>('Document deletion')
  },
  reprocess: (id: string) => {
    void id
    return unavailable<DocumentRecord>('Document reprocessing')
  },
  listChunks: (documentId?: string) => {
    void documentId
    return unavailable<KnowledgeChunk[]>('Knowledge-base chunk listing')
  },
  getEmbeddings: () => unavailable<EmbeddingGraph>('Embedding visualization'),
}
