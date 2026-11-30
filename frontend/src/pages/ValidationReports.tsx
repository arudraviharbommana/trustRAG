import { AlertCircle, ChevronDown, ChevronUp, FileCheck2, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import IntegrationNotice from '../components/common/IntegrationNotice'
import PageHeading from '../components/common/PageHeading'
import { validationService } from '../services/validationService'
import type { ClaimRecord, ValidationReport } from '../types/api'

function statusLabel(status: ClaimRecord['status']) {
  if (status === 'supported') return 'Supported'
  if (status === 'contradicted') return 'Contradicted'
  return 'Insufficient evidence'
}

export default function ValidationReports() {
  const [reports, setReports] = useState<ValidationReport[]>([])
  const [selected, setSelected] = useState<ValidationReport | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()

  useEffect(() => {
    let active = true
    const reportId = searchParams.get('report')
    const request = reportId ? validationService.get(reportId).then((report) => {
      if (active) setSelected(report)
      return [report]
    }) : validationService.list()
    request
      .then((items) => { if (active) setReports(items) })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Reports are unavailable.') })
    return () => { active = false }
  }, [searchParams])

  const filtered = reports.filter((report) => report.question.toLowerCase().includes(search.toLowerCase()))
    .filter((report) => statusFilter === 'all' || report.claims.some((claim) => claim.status === statusFilter))

  return (
    <div className="page-stack">
      <PageHeading eyebrow="ANSWER RELIABILITY" title="Validation Reports" description="Inspect generated answers alongside claim-level evidence and verification." />
      {error && <IntegrationNotice>{error}</IntegrationNotice>}
      {selected ? (
        <div className="report-detail">
          <section className="panel report-summary">
            <div className="panel-heading"><div><span className="eyebrow">VALIDATION REPORT</span><h2>{selected.question}</h2></div><span className="report-score">{selected.trustScore == null ? '—' : `${selected.trustScore}%`}<small>Trust score</small></span></div>
            <p className="answer-quote">{selected.answer}</p>
            <div className="report-counts">
              {(['supported', 'contradicted', 'insufficient_evidence'] as const).map((status) => (
                <span key={status} className={`claim-count ${status}`}><b>{selected.claims.filter((claim) => claim.status === status).length}</b>{statusLabel(status)}</span>
              ))}
            </div>
          </section>
          <section className="panel report-chart">
            <div className="panel-heading"><div><h2>Verification breakdown</h2><p>Claim outcome distribution for this report</p></div></div>
            <div className="report-chart-inner">
              {selected.claims.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={[
                    { status: 'Supported', count: selected.claims.filter((claim) => claim.status === 'supported').length },
                    { status: 'Contradicted', count: selected.claims.filter((claim) => claim.status === 'contradicted').length },
                    { status: 'Insufficient', count: selected.claims.filter((claim) => claim.status === 'insufficient_evidence').length },
                  ]}>
                    <CartesianGrid stroke="#eef1f7" vertical={false} /><XAxis dataKey="status" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="count" fill="#6478d9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <span className="muted-copy">This report has no claim-level verification data.</span>}
            </div>
          </section>
          <section className="claims-section">
            <div className="panel-heading"><div><h2>Claim verification</h2><p>{selected.claims.length} extracted claims</p></div></div>
            {selected.claims.map((claim) => {
              const isExpanded = expanded === claim.id
              return (
                <article className={`panel claim-card ${claim.status}`} key={claim.id}>
                  <button className="claim-toggle" onClick={() => setExpanded(isExpanded ? null : claim.id)} aria-expanded={isExpanded}>
                    <span className={`status-mark ${claim.status}`}>{claim.status === 'supported' ? 'S' : claim.status === 'contradicted' ? 'C' : '?'}</span>
                    <span className="claim-main"><strong>{claim.text}</strong><small>Claim {claim.id} · {claim.confidence == null ? 'Confidence unavailable' : `${Math.round(claim.confidence * 100)}% confidence`}</small></span>
                    <span className={`status-chip ${claim.status}`}>{statusLabel(claim.status)}</span>
                    {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                  {isExpanded && (
                    <div className="evidence-comparison">
                      <div><span className="evidence-label">GENERATED CLAIM</span><p>{claim.text}</p></div>
                      <div><span className="evidence-label">SUPPORTING EVIDENCE</span>
                        {claim.supportingEvidence.length ? claim.supportingEvidence.map((item, index) => <blockquote key={`${item.documentName}-${index}`}>{item.text}<cite>{item.documentName}{item.page ? ` · p. ${item.page}` : ''}</cite></blockquote>) : <p className="muted-copy">No supporting passage attached.</p>}
                      </div>
                      <div><span className="evidence-label">CONTRADICTING EVIDENCE</span>
                        {claim.contradictingEvidence.length ? claim.contradictingEvidence.map((item, index) => <blockquote key={`${item.documentName}-${index}`}>{item.text}<cite>{item.documentName}{item.page ? ` · p. ${item.page}` : ''}</cite></blockquote>) : <p className="muted-copy">No contradicting passage attached.</p>}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        </div>
      ) : (
        <section className="panel reports-list-panel">
          <div className="document-toolbar">
            <div className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reports by question..." aria-label="Search reports" /></div>
            <select className="select-control" aria-label="Filter by claim status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option><option value="supported">Supported</option><option value="contradicted">Contradicted</option><option value="insufficient_evidence">Insufficient evidence</option>
            </select>
          </div>
          {filtered.length ? filtered.map((report) => (
            <button key={report.id} className="report-list-row" onClick={() => setSelected(report)}>
              <span className="empty-icon"><FileCheck2 size={18} /></span><span className="report-list-copy"><strong>{report.question}</strong><small>{new Date(report.createdAt).toLocaleString()} · {report.claims.length} claims</small></span><span className="report-score">{report.trustScore == null ? '—' : `${report.trustScore}%`}</span>
            </button>
          )) : (
            <div className="table-empty"><div className="empty-icon">{error ? <AlertCircle size={20} /> : <FileCheck2 size={20} />}</div><strong>{error ? 'Reports could not be loaded' : 'No validation reports yet'}</strong><span>When report endpoints are available, full answers and source evidence will appear here.</span></div>
          )}
        </section>
      )}
      <IntegrationNotice>Report and claim details are shown only when returned by the backend. No scores or evidence are synthesized.</IntegrationNotice>
    </div>
  )
}
