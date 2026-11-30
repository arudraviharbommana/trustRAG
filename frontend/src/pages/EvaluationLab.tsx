import { Download, FlaskConical, Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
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
import { evaluationService } from '../services/evaluationService'
import type { EvaluationMetric } from '../types/api'

const metricNames = ['Faithfulness', 'Answer relevancy', 'Context precision', 'Context recall', 'Hallucination rate', 'Evidence coverage']

export default function EvaluationLab() {
  const [dataset, setDataset] = useState('')
  const [retrieval, setRetrieval] = useState('hybrid')
  const [embedding, setEmbedding] = useState('backend-default')
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [metrics, setMetrics] = useState<EvaluationMetric[]>([])
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv')

  const startEvaluation = async () => {
    if (!dataset.trim()) {
      setError('Enter an evaluation dataset identifier to continue.')
      return
    }
    setRunning(true)
    setError('')
    try {
      await evaluationService.start({ dataset: dataset.trim(), retrieval, embedding })
      setMetrics(await evaluationService.listMetrics())
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The evaluation could not be started.')
    } finally {
      setRunning(false)
    }
  }

  const exportResults = () => {
    if (!metrics.length) return
    const content = exportFormat === 'json'
      ? JSON.stringify(metrics, null, 2)
      : ['metric,value', ...metrics.map((metric) => `${metric.name},${metric.value ?? ''}`)].join('\n')
    const blob = new Blob([content], { type: exportFormat === 'json' ? 'application/json' : 'text/csv' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `trustrag-evaluation.${exportFormat}`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="RESEARCH & EXPERIMENTS" title="Evaluation Lab" description="Configure repeatable experiments and compare retrieval and validation quality." />
      <section className="panel experiment-config">
        <div className="panel-heading"><div><h2>New experiment</h2><p>Choose an evaluation dataset and pipeline configuration</p></div><FlaskConical size={18} className="muted-icon" /></div>
        <div className="experiment-form">
          <label><span>Dataset identifier</span><input className="form-control" value={dataset} onChange={(event) => setDataset(event.target.value)} placeholder="e.g. validation-set-v1" /></label>
          <label><span>Retrieval configuration</span><select className="form-control" value={retrieval} onChange={(event) => setRetrieval(event.target.value)}><option value="dense">Dense retrieval</option><option value="bm25">BM25 keyword</option><option value="hybrid">Hybrid retrieval</option><option value="hybrid-rerank">Hybrid + reranking</option></select></label>
          <label><span>Embedding model</span><select className="form-control" value={embedding} onChange={(event) => setEmbedding(event.target.value)}><option value="backend-default">Backend configured model</option></select></label>
          <button className="button button-primary" onClick={() => void startEvaluation()} disabled={running}><Play size={15} />{running ? 'Starting…' : 'Start evaluation'}</button>
        </div>
        {error && <div className="inline-error" role="alert">{error}</div>}
      </section>

      <section className="panel experiment-results">
        <div className="panel-heading">
          <div><h2>Experiment metrics</h2><p>Reported scores from the selected evaluation run</p></div>
          <div className="export-actions"><select aria-label="Export format" value={exportFormat} onChange={(event) => setExportFormat(event.target.value as 'csv' | 'json')}><option value="csv">CSV</option><option value="json">JSON</option></select><button className="button button-secondary button-small" onClick={exportResults} disabled={!metrics.length}><Download size={15} />Export</button></div>
        </div>
        {metrics.length ? (
          <div className="metrics-content">
            <div className="metrics-chart"><ResponsiveContainer width="100%" height={240}><BarChart data={metrics}><CartesianGrid stroke="#eef1f7" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis domain={[0, 1]} tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="value" fill="#6478d9" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
            <div className="metric-list">{metricNames.map((name) => {
              const metric = metrics.find((item) => item.name === name)
              return <div key={name}><span>{name}</span><strong>{metric?.value == null ? 'Unavailable' : metric.value.toFixed(3)}</strong></div>
            })}</div>
          </div>
        ) : (
          <div className="metrics-empty">
            <div className="metrics-placeholder-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={metricNames.map((name) => ({ name }))}><CartesianGrid stroke="#eef1f7" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis domain={[0, 1]} tickLine={false} axisLine={false} /><Tooltip /></BarChart></ResponsiveContainer></div>
            <div className="empty-overlay"><div className="empty-icon"><RotateCcw size={19} /></div><strong>No evaluation results</strong><span>Scores are not generated until a backend evaluation run completes.</span></div>
          </div>
        )}
      </section>
      <IntegrationNotice>Evaluation dataset discovery, experiment execution, and scores are not implemented by the current API. The selectable options are experiment configuration only, not reported results.</IntegrationNotice>
    </div>
  )
}
