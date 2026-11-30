import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CircleHelp,
  FileStack,
  FlaskConical,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
import { getBackendHealth } from '../services/api'
import type { BackendHealth } from '../types/api'
import { pipelineStages } from '../three/pipelineData'
import type { PipelineStage } from '../three/pipelineData'

const PipelineScene = lazy(() => import('../three/PipelineScene'))

const stats = [
  { label: 'Documents indexed', value: '—', note: 'Waiting for document data', icon: FileStack, tone: 'blue' },
  { label: 'Processed chunks', value: '—', note: 'Waiting for index data', icon: BookOpenCheck, tone: 'violet' },
  { label: 'Queries processed', value: '—', note: 'No query data available', icon: CircleHelp, tone: 'amber' },
  { label: 'Average trust score', value: '—', note: 'Requires validation reports', icon: ShieldCheck, tone: 'green' },
  { label: 'Supported claims', value: '—', note: 'Requires claim verification data', icon: ShieldCheck, tone: 'green' },
  { label: 'Contradicted claims', value: '—', note: 'Requires claim verification data', icon: CircleHelp, tone: 'amber' },
]

export default function Overview() {
  const [health, setHealth] = useState<BackendHealth | null>(null)
  const [healthError, setHealthError] = useState(false)
  const [selectedStage, setSelectedStage] = useState<PipelineStage>(pipelineStages[0])

  useEffect(() => {
    let active = true
    getBackendHealth()
      .then((response) => { if (active) setHealth(response) })
      .catch(() => { if (active) setHealthError(true) })
    return () => { active = false }
  }, [])

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="RESEARCH WORKSPACE"
        title="Overview"
        description="Monitor your evidence pipeline and answer reliability at a glance."
        actions={<Link className="button button-primary" to="/ask"><BookOpenCheck size={16} />Ask a question</Link>}
      />

      <div className="welcome-strip">
        <div className="welcome-icon"><ShieldCheck size={20} /></div>
        <div><strong>Evidence-first answers, with every claim accounted for.</strong><p>TrustRAG traces each response back to its source evidence.</p></div>
        <span className={`connection-tag ${health ? 'connected' : healthError ? 'disconnected' : ''}`}><span className="status-dot" />{health ? `${health.project} connected` : healthError ? 'Backend unavailable' : 'Checking backend'}</span>
      </div>

      <section className="stats-grid" aria-label="Workspace metrics">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
            <span className="stat-label">{label}</span>
            <strong className="stat-value">{value}</strong>
            <span className="stat-note">{note}</span>
          </article>
        ))}
      </section>

      <div className="content-grid overview-grid">
        <section className="panel trend-panel">
          <div className="panel-heading">
            <div><h2>Trust score trend</h2><p>Validation outcomes over time</p></div>
            <button type="button" className="select-control" disabled aria-label="Time range not available">Last 30 days</button>
          </div>
          <div className="chart-empty">
            <div className="chart-placeholder">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[]} margin={{ top: 10, right: 6, bottom: 0, left: -24 }}>
                  <CartesianGrid stroke="#eef1f7" vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#4263eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="empty-overlay"><div className="empty-icon"><ShieldCheck size={20} /></div><strong>No validation data yet</strong><span>Trust trends will appear after reports are available.</span></div>
          </div>
        </section>

        <section className="panel distribution-panel">
          <div className="panel-heading"><div><h2>Claim verification</h2><p>Evidence status distribution</p></div><span className="panel-more">All time</span></div>
          <div className="distribution-empty">
            <div className="donut-empty"><div><span>—</span><small>claims</small></div></div>
            <p>Claim data is not connected yet.</p>
          </div>
          <div className="legend-list">
            <span><i className="legend-dot supported" />Supported <b>—</b></span>
            <span><i className="legend-dot contradicted" />Contradicted <b>—</b></span>
            <span><i className="legend-dot insufficient" />Insufficient evidence <b>—</b></span>
          </div>
        </section>

        <section className="panel recent-panel">
          <div className="panel-heading"><div><h2>Recent documents</h2><p>Latest additions to your knowledge base</p></div><Link to="/documents" className="text-link">View documents <ArrowRight size={14} /></Link></div>
          <div className="table-empty"><div className="empty-icon"><FileStack size={20} /></div><strong>No documents indexed</strong><span>Upload source material to get started.</span><Link className="button button-secondary button-small" to="/documents"><Upload size={15} />Add documents</Link></div>
        </section>

        <section className="panel reports-panel">
          <div className="panel-heading"><div><h2>Recent validation reports</h2><p>Review evidence-backed answers</p></div><Link to="/reports" className="text-link">All reports <ArrowRight size={14} /></Link></div>
          <div className="table-empty"><div className="empty-icon"><ShieldCheck size={20} /></div><strong>No reports to show</strong><span>Reports appear here after question answering is integrated.</span></div>
        </section>
        <section className="panel recent-query-panel">
          <div className="panel-heading"><div><h2>Recent query activity</h2><p>Questions and validation outcomes from this workspace</p></div><Link to="/history" className="text-link">View history <ArrowRight size={14} /></Link></div>
          <div className="table-empty"><div className="empty-icon"><CircleHelp size={20} /></div><strong>No query activity yet</strong><span>Query activity will appear when the answering and history APIs are connected.</span></div>
        </section>
        <section className="panel dashboard-pipeline">
          <div className="panel-heading"><div><h2>TrustRAG architecture</h2><p>Conceptual processing stages · not live execution telemetry</p></div><Link to="/pipeline" className="text-link">Explore pipeline <ArrowRight size={14} /></Link></div>
          <Suspense fallback={<div className="dashboard-scene-loading"><span className="spinner" />Loading architecture visualization…</div>}>
            <PipelineScene onSelect={setSelectedStage} selectedId={selectedStage.id} />
          </Suspense>
        </section>
      </div>

      <section className="panel quick-actions-panel">
        <div className="panel-heading"><div><h2>Get started</h2><p>Choose your next step</p></div></div>
        <div className="quick-actions">
          <Link to="/documents" className="quick-action"><span className="quick-icon blue"><Upload size={17} /></span><span><strong>Upload documents</strong><small>Build your source library</small></span><ArrowUpRight size={16} /></Link>
          <Link to="/ask" className="quick-action"><span className="quick-icon violet"><BookOpenCheck size={17} /></span><span><strong>Ask a question</strong><small>Get an evidence-backed answer</small></span><ArrowUpRight size={16} /></Link>
          <Link to="/evaluations" className="quick-action"><span className="quick-icon amber"><FlaskConical size={17} /></span><span><strong>Explore evaluations</strong><small>Compare research metrics</small></span><ArrowDownRight size={16} /></Link>
        </div>
      </section>

      {!health && healthError && <IntegrationNotice>Could not reach the FastAPI health check. Confirm the backend is running and VITE_API_BASE_URL is configured.</IntegrationNotice>}
    </div>
  )
}
