import { AlertCircle, Check, KeyRound, Save, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import PageHeading from '../components/common/PageHeading'
import IntegrationNotice from '../components/common/IntegrationNotice'
import { settingsService } from '../services/settingsService'

const sections = [
  { id: 'general', label: 'General' },
  { id: 'llm', label: 'LLM configuration' },
  { id: 'embedding', label: 'Embeddings' },
  { id: 'retrieval', label: 'Retrieval' },
  { id: 'validation', label: 'Validation' },
  { id: 'api', label: 'API configuration' },
  { id: 'account', label: 'Account' },
]

export default function Settings() {
  const [active, setActive] = useState('general')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [workspaceName, setWorkspaceName] = useState('Research workspace')
  const [apiBaseUrl, setApiBaseUrl] = useState(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000')
  const [searchMode, setSearchMode] = useState('hybrid')
  const [topK, setTopK] = useState(5)
  const [reranking, setReranking] = useState(true)
  const [similarityThreshold, setSimilarityThreshold] = useState(0.65)

  const saveSettings = async () => {
    if (!workspaceName.trim()) {
      setError('Workspace name is required.')
      return
    }
    let parsedUrl: URL
    try {
      parsedUrl = new URL(apiBaseUrl)
    } catch {
      setError('Enter a valid backend URL.')
      return
    }
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      setError('Backend URL must use HTTP or HTTPS.')
      return
    }
    if (!Number.isInteger(topK) || topK < 1 || topK > 100) {
      setError('Default top-K must be an integer between 1 and 100.')
      return
    }
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      await settingsService.update({
        workspaceName: workspaceName.trim(),
        apiBaseUrl: parsedUrl.origin,
        retrieval: { searchMode, topK, reranking },
        validation: { similarityThreshold },
      })
      setSaved(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Settings could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="WORKSPACE PREFERENCES" title="Settings" description="Configure the research workspace and review backend-managed model settings." actions={<button className="button button-primary" onClick={() => void saveSettings()} disabled={saving}><Save size={16} />{saving ? 'Saving…' : 'Save changes'}</button>} />
      {error && <div className="inline-error" role="alert"><AlertCircle size={16} />{error}</div>}
      {saved && <div className="inline-success" role="status"><Check size={16} />Settings saved.</div>}
      <div className="settings-layout">
        <nav className="panel settings-nav" aria-label="Settings sections">
          {sections.map((section) => <button key={section.id} className={active === section.id ? 'active' : ''} onClick={() => { setActive(section.id); document.getElementById(`settings-${section.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}>{section.label}</button>)}
        </nav>
        <div className="settings-content">
          <section id="settings-general" className={`panel settings-section${active === 'general' ? ' highlighted' : ''}`} onFocus={() => setActive('general')}>
            <div className="panel-heading"><div><h2>General settings</h2><p>Customize this workspace</p></div></div>
            <label className="settings-field"><span>Workspace name</span><input className="form-control" value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} /></label>
            <label className="settings-field"><span>Interface theme</span><select className="form-control" defaultValue="light"><option value="light">Light</option></select><small>TrustRAG uses a consistent light theme.</small></label>
          </section>
          <section id="settings-llm" className={`panel settings-section${active === 'llm' ? ' highlighted' : ''}`} onFocus={() => setActive('llm')}>
            <div className="panel-heading"><div><h2>LLM configuration</h2><p>Provider credentials and model selection are managed securely by the backend.</p></div><KeyRound size={18} className="muted-icon" /></div>
            <div className="managed-setting"><span className="setting-status-dot" /><span><strong>Model provider</strong><small>Backend-managed · no provider secrets are stored in this frontend</small></span><b>Not connected</b></div>
            <div className="managed-setting"><span className="setting-status-dot" /><span><strong>Generation parameters</strong><small>Temperature and model options are exposed by the API when supported</small></span><b>Unavailable</b></div>
            <div className="security-callout"><ShieldCheck size={17} /><span>Never paste API keys here. Configure provider secrets through your backend’s secure environment.</span></div>
          </section>
          <section id="settings-embedding" className={`panel settings-section${active === 'embedding' ? ' highlighted' : ''}`} onFocus={() => setActive('embedding')}>
            <div className="panel-heading"><div><h2>Embedding configuration</h2><p>Embedding model availability is determined by the backend.</p></div></div>
            <label className="settings-field"><span>Embedding model</span><select className="form-control" disabled><option>Backend configured model</option></select></label>
          </section>
          <section id="settings-retrieval" className={`panel settings-section${active === 'retrieval' ? ' highlighted' : ''}`} onFocus={() => setActive('retrieval')}>
            <div className="panel-heading"><div><h2>Retrieval configuration</h2><p>Default retrieval behavior for question-answering runs.</p></div></div>
            <div className="settings-two-col"><label className="settings-field"><span>Default search mode</span><select className="form-control" value={searchMode} onChange={(event) => setSearchMode(event.target.value)}><option value="hybrid">Hybrid</option><option value="semantic">Semantic</option><option value="keyword">BM25 keyword</option></select></label><label className="settings-field"><span>Default top-K</span><input className="form-control" type="number" value={topK} onChange={(event) => setTopK(Number(event.target.value))} min={1} max={100} required /></label></div>
            <label className="check-setting"><input type="checkbox" checked={reranking} onChange={(event) => setReranking(event.target.checked)} /><span><strong>Enable reranking by default</strong><small>Use a reranker when available on the backend.</small></span></label>
          </section>
          <section id="settings-validation" className={`panel settings-section${active === 'validation' ? ' highlighted' : ''}`} onFocus={() => setActive('validation')}>
            <div className="panel-heading"><div><h2>Validation configuration</h2><p>Claim verification and evidence thresholds.</p></div></div>
            <label className="settings-field"><span>Minimum evidence similarity</span><div className="range-setting"><input type="range" min="0" max="1" value={similarityThreshold} onChange={(event) => setSimilarityThreshold(Number(event.target.value))} step="0.05" /><span>{similarityThreshold.toFixed(2)}</span></div><small>Applied only when supported by the configured validation pipeline.</small></label>
          </section>
          <section id="settings-api" className={`panel settings-section${active === 'api' ? ' highlighted' : ''}`} onFocus={() => setActive('api')}>
            <div className="panel-heading"><div><h2>API configuration</h2><p>Connect the user interface to your FastAPI service.</p></div></div>
            <label className="settings-field"><span>Backend base URL</span><input className="form-control" type="url" value={apiBaseUrl} onChange={(event) => setApiBaseUrl(event.target.value)} /></label>
            <small className="field-hint">The active API base URL is loaded from VITE_API_BASE_URL. Changing this value requires backend integration support to persist.</small>
          </section>
          <section id="settings-account" className={`panel settings-section${active === 'account' ? ' highlighted' : ''}`} onFocus={() => setActive('account')}>
            <div className="panel-heading"><div><h2>Account settings</h2><p>Workspace profile and access details.</p></div></div>
            <div className="managed-setting"><div className="avatar">TR</div><span><strong>Research workspace</strong><small>Personal workspace</small></span><b>Local profile</b></div>
          </section>
        </div>
      </div>
      <IntegrationNotice>Settings retrieval and updates are not available in the current backend. Changes are kept in the current view only; sensitive provider keys are never accepted or saved here.</IntegrationNotice>
    </div>
  )
}
