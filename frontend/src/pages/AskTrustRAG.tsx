import { AlertCircle, ArrowRight, BookOpenCheck, ChevronDown, Circle, Send, Settings2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import IntegrationNotice from '../components/common/IntegrationNotice'
import PageHeading from '../components/common/PageHeading'
import { queryService } from '../services/queryService'
import type { QueryRequest, ValidationReport } from '../types/api'

const processingStages = [
  'Query received',
  'Query embedding generated',
  'Relevant chunks retrieved',
  'Reranking completed',
  'Context constructed',
  'Answer generated',
  'Claims extracted',
  'Claims verified',
  'Trust report generated',
]

export default function AskTrustRAG() {
  const [question, setQuestion] = useState('')
  const [searchMode, setSearchMode] = useState<QueryRequest['searchMode']>('hybrid')
  const [topK, setTopK] = useState(5)
  const [chunkSize, setChunkSize] = useState(512)
  const [chunkOverlap, setChunkOverlap] = useState(64)
  const [threshold, setThreshold] = useState(0.65)
  const [reranking, setReranking] = useState(true)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState<ValidationReport | null>(null)

  const submitQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!question.trim()) {
      setError('Enter a question before submitting.')
      return
    }
    if (!Number.isInteger(chunkSize) || chunkSize < 64 || chunkSize > 4096) {
      setError('Chunk size must be an integer between 64 and 4096.')
      return
    }
    if (!Number.isInteger(chunkOverlap) || chunkOverlap < 0 || chunkOverlap >= chunkSize) {
      setError('Chunk overlap must be a non-negative integer smaller than chunk size.')
      return
    }
    setSubmitting(true)
    setError('')
    setReport(null)
    try {
      const result = await queryService.submit({
        question: question.trim(),
        searchMode,
        topK,
        chunkSize,
        chunkOverlap,
        similarityThreshold: threshold,
        reranking,
      })
      setReport(result)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The question could not be processed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-stack ask-page">
      <PageHeading eyebrow="EVIDENCE-GROUNDED QA" title="Ask TrustRAG" description="Ask questions across your sources and inspect the evidence behind every claim." />
      <div className="ask-layout">
        <aside className="panel retrieval-panel">
          <div className="panel-heading"><div><h2>Query setup</h2><p>Configure this retrieval run</p></div><Settings2 size={18} className="muted-icon" /></div>
          <label className="field-label" htmlFor="collection-select">Document collection</label>
          <select id="collection-select" className="form-control" disabled><option>No collections available</option></select>
          <span className="field-hint">Collections will load when document APIs are connected.</span>

          <label className="field-label" htmlFor="search-mode">Search mode</label>
          <select id="search-mode" className="form-control" value={searchMode} onChange={(event) => setSearchMode(event.target.value as QueryRequest['searchMode'])}>
            <option value="hybrid">Hybrid search</option><option value="semantic">Semantic search</option><option value="keyword">BM25 keyword</option>
          </select>

          <button type="button" className="advanced-toggle" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen(!advancedOpen)}>
            <span>Retrieval settings</span><ChevronDown size={16} className={advancedOpen ? 'rotated' : ''} />
          </button>
          {advancedOpen && (
            <div className="advanced-fields">
              <label className="field-label" htmlFor="top-k">Top-K chunks <span>{topK}</span></label>
              <input id="top-k" type="range" min="1" max="20" value={topK} onChange={(event) => setTopK(Number(event.target.value))} />
              <label className="field-label" htmlFor="similarity-threshold">Similarity threshold <span>{threshold.toFixed(2)}</span></label>
              <input id="similarity-threshold" type="range" min="0" max="1" step="0.05" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
              <label className="toggle-row"><span><strong>Reranking</strong><small>Reorder retrieved chunks</small></span><input type="checkbox" checked={reranking} onChange={(event) => setReranking(event.target.checked)} /><i /></label>
              <label className="field-label" htmlFor="chunk-size">Chunk size</label><input id="chunk-size" className="form-control" type="number" value={chunkSize} onChange={(event) => setChunkSize(Number(event.target.value))} min={64} max={4096} required />
              <label className="field-label" htmlFor="chunk-overlap">Chunk overlap</label><input id="chunk-overlap" className="form-control" type="number" value={chunkOverlap} onChange={(event) => setChunkOverlap(Number(event.target.value))} min={0} max={1024} required />
              <label className="field-label" htmlFor="llm-model">LLM model</label><select id="llm-model" className="form-control" disabled><option>Backend-managed model</option></select>
              <label className="field-label" htmlFor="temperature">Temperature</label><input id="temperature" className="form-control" type="text" value="Managed by backend" disabled />
            </div>
          )}
          <div className="model-note"><span className="model-dot" /><span><strong>LLM configuration</strong><small>Managed by backend settings</small></span></div>
        </aside>

        <div className="ask-main">
          <form className="panel question-panel" onSubmit={(event) => void submitQuestion(event)}>
            <label className="field-label" htmlFor="question-input">Your question</label>
            <textarea id="question-input" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question about your documents…" rows={4} maxLength={2000} required />
            <div className="question-footer"><span>{question.length}/2,000 characters · Responses are grounded in your sources</span><button className="button button-primary" type="submit" disabled={submitting}><Send size={15} />{submitting ? 'Submitting…' : 'Ask TrustRAG'}</button></div>
          </form>
          {error && <div className="inline-error" role="alert"><AlertCircle size={16} />{error}</div>}

          <section className="panel answer-panel">
            <div className="panel-heading"><div><h2>Answer</h2><p>Generated response and linked source evidence</p></div><span className={`waiting-badge${report ? ' report-ready' : ''}`}><Circle size={9} />{report ? 'Complete' : 'Not run'}</span></div>
            {report ? (
              <div className="answer-content">
                <p>{report.answer}</p>
                <div className="answer-sources">
                  <strong>Evidence cited</strong>
                  {report.claims.flatMap((claim) => claim.supportingEvidence).length
                    ? report.claims.flatMap((claim) => claim.supportingEvidence).map((evidence, index) => (
                      <blockquote key={`${evidence.documentName}-${index}`}>{evidence.text}<cite>{evidence.documentName}{evidence.page ? ` · p. ${evidence.page}` : ''}</cite></blockquote>
                    ))
                    : <span>No supporting evidence was returned with this report.</span>}
                </div>
              </div>
            ) : (
              <div className="answer-empty"><div className="answer-orbit"><BookOpenCheck size={23} /></div><strong>Your evidence-backed answer will appear here</strong><p>Submit a question to retrieve relevant passages and verify answer claims.</p><span className="answer-arrow"><ArrowRight size={15} /> Sources are traceable and claim-level verification is visible</span></div>
            )}
          </section>
        </div>

        <aside className="panel run-panel">
          <div className="panel-heading"><div><h2>Run details</h2><p>Execution telemetry</p></div></div>
          <div className="trust-score-empty"><div className="score-ring" style={report?.trustScore == null ? undefined : { background: `conic-gradient(#4ba97f ${report.trustScore}%, #e9edf5 ${report.trustScore}% 100%)` }}><span>{report?.trustScore ?? '—'}</span></div><span>Trust score</span><small>{report?.trustScore == null ? 'Available after validation' : 'Report score'}</small></div>
          <div className="run-divider" />
          <div className="panel-subheading"><strong>Processing stages</strong><span>{submitting ? 'Awaiting backend' : 'Not started'}</span></div>
          <ol className="stage-list">
            {processingStages.map((stage) => (
              <li key={stage}>
                <span className="stage-indicator"><Circle size={8} /></span>
                <span>{stage}</span>
              </li>
            ))}
          </ol>
          <div className="validation-summary"><ShieldCheck size={17} /><span><strong>Validation summary</strong><small>{report ? `${report.claims.length} claims · ${report.claims.filter((claim) => claim.status === 'supported').length} supported` : 'Waiting for a completed run'}</small></span></div>
        </aside>
      </div>
      <IntegrationNotice>Question answering, retrieval settings, and stage telemetry are not available in the current backend. Submitting will report the missing integration without generating a sample answer.</IntegrationNotice>
    </div>
  )
}
