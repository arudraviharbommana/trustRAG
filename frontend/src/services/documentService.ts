import api, { unavailable } from './api'
import type { DocumentRecord, EmbeddingGraph, KnowledgeChunk } from '../types/api'

export const documentService = {
  list: async () => {
    const { data } = await api.get<DocumentRecord[]>('/api/documents')
    return data
  },
  upload: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file, file.name)
    const { data } = await api.post<DocumentRecord>('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  remove: async (id: string) => {
    await api.delete(`/api/documents/${encodeURIComponent(id)}`)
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
