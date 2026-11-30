import { GitBranch, List, Orbit } from 'lucide-react'
import { useState } from 'react'
import PageHeading from '../components/common/PageHeading'
import PipelineScene from '../three/PipelineScene'
import { pipelineStages } from '../three/pipelineData'
import type { PipelineStage } from '../three/pipelineData'

export default function PipelineExplorer() {
  const [view, setView] = useState<'3d' | '2d'>('3d')
  const [selected, setSelected] = useState<PipelineStage>(pipelineStages[0])

  return (
    <div className="page-stack">
      <PageHeading eyebrow="SYSTEM ARCHITECTURE" title="Pipeline Explorer" description="Explore how source material can move through retrieval, generation, and claim verification." />
      <div className="pipeline-toolbar">
        <div className="view-tabs" role="tablist" aria-label="Pipeline visualization mode">
          <button role="tab" aria-selected={view === '3d'} className={view === '3d' ? 'selected' : ''} onClick={() => setView('3d')}><Orbit size={15} />3D view</button>
          <button role="tab" aria-selected={view === '2d'} className={view === '2d' ? 'selected' : ''} onClick={() => setView('2d')}><List size={15} />Accessible 2D view</button>
        </div>
        <span className="pipeline-hint"><GitBranch size={15} />Select a stage to inspect its role</span>
      </div>
      <div className={`pipeline-layout${view === '2d' ? ' pipeline-layout-2d' : ''}`}>
        <section className="panel pipeline-visual-panel">
          <div className="panel-heading"><div><h2>TrustRAG processing architecture</h2><p>Conceptual workflow · not live execution telemetry</p></div><span className="architecture-badge">14 stages</span></div>
          {view === '3d' ? <PipelineScene onSelect={setSelected} selectedId={selected.id} /> : (
            <ol className="pipeline-list">
              {pipelineStages.map((stage, index) => (
                <li key={stage.id} className={selected.id === stage.id ? 'selected' : ''}>
                  <button onClick={() => setSelected(stage)} aria-current={selected.id === stage.id ? 'step' : undefined}>
                    <span className="pipeline-index">{String(index + 1).padStart(2, '0')}</span><span className="pipeline-list-name">{stage.label}<small>{stage.group}</small></span>
                  </button>
                  {index < pipelineStages.length - 1 && <span className="pipeline-connector" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          )}
          {view === '3d' && <div className="scene-legend pipeline-legend"><span>Drag to orbit · Scroll to zoom · Click a node to select</span><span>Keyboard-accessible 2D view available</span></div>}
        </section>
        <aside className="panel stage-detail-panel">
          <span className="aside-label">STAGE DETAILS</span>
          <div className="detail-stage-number">{String(pipelineStages.findIndex((stage) => stage.id === selected.id) + 1).padStart(2, '0')}<span>/ 14</span></div>
          <span className="stage-group">{selected.group}</span>
          <h2>{selected.label}</h2>
          <p>{selected.detail}</p>
          <div className="stage-detail-divider" />
          <span className="aside-label">IMPLEMENTATION STATUS</span>
          <div className="unavailable-status"><span className="status-dot" />Backend telemetry unavailable</div>
          <small className="muted-copy">This diagram describes the intended architecture. It does not imply that a stage has run or that a model is configured.</small>
        </aside>
      </div>
    </div>
  )
}
