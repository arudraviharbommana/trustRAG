import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import './App.css'

const AskTrustRAG = lazy(() => import('./pages/AskTrustRAG'))
const Documents = lazy(() => import('./pages/Documents'))
const EvaluationLab = lazy(() => import('./pages/EvaluationLab'))
const History = lazy(() => import('./pages/History'))
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'))
const Overview = lazy(() => import('./pages/Overview'))
const PipelineExplorer = lazy(() => import('./pages/PipelineExplorer'))
const Settings = lazy(() => import('./pages/Settings'))
const ValidationReports = lazy(() => import('./pages/ValidationReports'))

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route element={<Suspense fallback={<div className="route-loading"><span className="spinner" />Loading workspace…</div>}><Outlet /></Suspense>}>
            <Route index element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="/ask" element={<AskTrustRAG />} />
            <Route path="/reports" element={<ValidationReports />} />
            <Route path="/pipeline" element={<PipelineExplorer />} />
            <Route path="/evaluations" element={<EvaluationLab />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
