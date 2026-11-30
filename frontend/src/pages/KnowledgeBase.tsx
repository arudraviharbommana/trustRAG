import { Database, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import IntegrationNotice from '../components/common/IntegrationNotice'
import PageHeading from '../components/common/PageHeading'
import EmbeddingScene from '../three/EmbeddingScene'
import type { EmbeddingGraph, EmbeddingPoint, KnowledgeChunk } from '../types/api'
import { documentService } from '../services/documentService'

export default function KnowledgeBase() {
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'space' | 'chunks'>('space')
  const [chunks, setChunks] = useState<KnowledgeChunk[]>([])
  const [graph, setGraph] = useState<EmbeddingGraph>({ points: [], relationships: [] })
  const [selected, setSelected] = useState<EmbeddingPoint | null>(null)
  const [selectedChunk, setSelectedChunk] = useState<KnowledgeChunk | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([documentService.listChunks(), documentService.getEmbeddings()])
      .then(([indexedChunks, embeddingGraph]) => {
        if (active) {
          setChunks(indexedChunks)
          setGraph(embeddingGraph)
        }
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Knowledge-base data is unavailable.') })
    return () => { active = false }
  }, [])

  const filteredChunks = chunks.filter((chunk) =>
    `${chunk.documentName} ${chunk.text}`.toLowerCase().includes(search.toLowerCase()),
  )
  const visiblePoints = graph.points.filter((point) =>
    `${point.label} ${point.documentName ?? ''} ${point.content ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  )
  const visiblePointIds = new Set(visiblePoints.map((point) => point.id))
  const visibleRelationships = graph.relationships.filter((edge) =>
    visiblePointIds.has(edge.sourceId) && visiblePointIds.has(edge.targetId),
  )
  const activeSelection = selected && visiblePointIds.has(selected.id) ? selected : null

  return (
    <div className="page-stack">
      <PageHeading eyebrow="RETRIEVAL CONTEXT" title="Knowledge Base" description="Explore indexed passages and the source context used for retrieval." />
      {error && <IntegrationNotice>{error}</IntegrationNotice>}
      <section className="panel knowledge-panel">
        <div className="panel-heading knowledge-heading">
          <div><h2>Indexed content</h2><p>Browse chunks with their original document and page references.</p></div>
          <div className="view-tabs" role="tablist" aria-label="Knowledge base view">
            <button role="tab" aria-selected={view === 'space'} className={view === 'space' ? 'selected' : ''} onClick={() => setView('space')}>Embedding space</button>
            <button role="tab" aria-selected={view === 'chunks'} className={view === 'chunks' ? 'selected' : ''} onClick={() => setView('chunks')}>Chunk list</button>
          </div>
        </div>
        <div className="knowledge-toolbar">
          <div className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chunks..." aria-label="Search knowledge chunks" /></div>
          <select className="select-control" aria-label="Filter by document" disabled><option>All documents</option></select>
        </div>
        {view === 'space' ? (
          <div className="embedding-layout">
            <div className="embedding-wrap">
              <EmbeddingScene points={visiblePoints} relationships={visibleRelationships} selectedId={activeSelection?.id ?? null} onSelect={setSelected} />
              {visiblePoints.length === 0 && <div className="embedding-empty"><div className="empty-icon"><Database size={19} /></div><strong>{search && graph.points.length ? 'No matching embedding points' : 'No embedding coordinates available'}</strong><span>Real points and explicitly returned relationships will appear when the backend exposes them.</span></div>}
              <div className="scene-legend"><span><i className="legend-dot blue-dot" />Document / chunk</span><span>Drag to rotate · Scroll to zoom</span></div>
            </div>
            <aside className="detail-aside">
              <span className="aside-label">SELECTED NODE</span>
              {activeSelection ? <><h3>{activeSelection.label}</h3><p>Node ID: {activeSelection.id}</p>{activeSelection.documentName && <p>Source: {activeSelection.documentName}{activeSelection.page ? ` · p. ${activeSelection.page}` : ''}</p>}{activeSelection.content && <p className="selected-content">{activeSelection.content}</p>}{!activeSelection.content && <p className="muted-copy">The backend did not include source text for this point.</p>}</> : <div className="selection-empty"><span className="selection-ring" /><strong>Select a node to inspect</strong><p>Click a point in the embedding space to view its source details.</p></div>}
            </aside>
          </div>
        ) : (
          filteredChunks.length ? (
            <div className="chunk-browser">
              <div className="chunk-list">
                {filteredChunks.map((chunk) => (
                  <button key={chunk.id} className={`chunk-row${selectedChunk?.id === chunk.id ? ' selected' : ''}`} onClick={() => setSelectedChunk(chunk)}>
                    <strong>{chunk.documentName}</strong><small>{chunk.chunkIndex == null ? `Chunk ${chunk.id}` : `Chunk ${chunk.chunkIndex}`}{chunk.page ? ` · p. ${chunk.page}` : ''}</small><span>{chunk.text.slice(0, 170)}{chunk.text.length > 170 ? '…' : ''}</span>
                  </button>
                ))}
              </div>
              <aside className="chunk-detail">
                {selectedChunk ? <><span className="aside-label">SOURCE PASSAGE</span><h3>{selectedChunk.documentName}</h3><span className="field-hint">{selectedChunk.page ? `Page ${selectedChunk.page}` : 'Page reference unavailable'}{selectedChunk.chunkIndex == null ? '' : ` · Chunk ${selectedChunk.chunkIndex}`}</span><p>{selectedChunk.text}</p></> : <div className="selection-empty"><span className="selection-ring" /><strong>Select a chunk</strong><p>Choose a passage to inspect its complete text and source reference.</p></div>}
              </aside>
            </div>
          ) : (
            <div className="chunk-empty">
              <div className="empty-icon"><Database size={20} /></div><strong>{search && chunks.length ? 'No matching chunks' : 'No chunks indexed'}</strong>
              <span>{search && chunks.length ? 'Try another search.' : 'Indexed chunks will appear here with source document and page metadata.'}</span>
            </div>
          )
        )}
      </section>
      <IntegrationNotice>Chunk search and embedding coordinates require backend endpoints. The visualization intentionally contains no generated or simulated relationships.</IntegrationNotice>
    </div>
  )
}
