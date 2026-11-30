import { CalendarDays, Clock3, FileCheck2, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import IntegrationNotice from '../components/common/IntegrationNotice'
import PageHeading from '../components/common/PageHeading'
import { historyService } from '../services/historyService'
import type { ValidationReport } from '../types/api'

export default function History() {
  const [items, setItems] = useState<ValidationReport[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    historyService.list()
      .then((records) => { if (active) setItems(records) })
      .catch((reason: unknown) => {
        if (active) {
          setItems([])
          setError(reason instanceof Error ? reason.message : 'History could not be loaded.')
        }
      })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => items
    .filter((item) => item.question.toLowerCase().includes(search.toLowerCase()))
    .filter((item) => status === 'all' || item.claims.some((claim) => claim.status === status))
    .filter((item) => !startDate || item.createdAt.slice(0, 10) >= startDate)
    .filter((item) => !endDate || item.createdAt.slice(0, 10) <= endDate), [items, search, status, startDate, endDate])

  const deleteHistory = async (item: ValidationReport) => {
    if (!window.confirm('Delete this history record?')) return
    try {
      await historyService.remove(item.id)
      setItems((current) => current.filter((entry) => entry.id !== item.id))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'History record could not be deleted.')
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="PAST QUERIES" title="History" description="Return to previous questions and review their validation outcomes." />
      {error && <IntegrationNotice>{error}</IntegrationNotice>}
      <section className="panel history-panel">
        <div className="history-filters">
          <div className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search past questions..." aria-label="Search query history" /></div>
          <select className="select-control" aria-label="Filter by validation status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="supported">Supported</option><option value="contradicted">Contradicted</option><option value="insufficient_evidence">Insufficient evidence</option></select>
          <label className="date-filter"><CalendarDays size={15} /><input type="date" aria-label="Start date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label className="date-filter"><CalendarDays size={15} /><input type="date" aria-label="End date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
        </div>
        {filtered.length ? filtered.map((item) => (
          <div className="history-row" key={item.id}>
            <div className="history-row-icon"><FileCheck2 size={18} /></div>
            <button className="history-question" onClick={() => navigate(`/reports?report=${encodeURIComponent(item.id)}`)}>
              <strong>{item.question}</strong><span><Clock3 size={13} />{new Date(item.createdAt).toLocaleString()}</span>
            </button>
            <div className="history-outcome"><b>{item.trustScore == null ? '—' : `${item.trustScore}%`}</b><span>Trust score</span></div>
            <span className="history-claims">{item.claims.length} claims</span>
            <button className="icon-button danger-hover" aria-label="Delete history record" onClick={() => void deleteHistory(item)}><Trash2 size={16} /></button>
          </div>
        )) : (
          <div className="table-empty"><div className="empty-icon"><Clock3 size={20} /></div><strong>{search || startDate || endDate || status !== 'all' ? 'No matching history' : 'No query history yet'}</strong><span>{error ? 'History could not be loaded from the backend.' : 'Questions and their validation reports will be listed here.'}</span></div>
        )}
      </section>
      <IntegrationNotice>History records are provided by the backend. Filters do not create or retain query data in the browser.</IntegrationNotice>
    </div>
  )
}
