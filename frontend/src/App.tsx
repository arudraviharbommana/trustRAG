import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import './App.css'

const EvaluatePage = lazy(() => import('./pages/EvaluatePage'))
const KnowledgeBasePage = lazy(() => import('./pages/KnowledgeBasePage'))

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route element={<Suspense fallback={<div className="route-loading"><span className="spinner" />Loading workspace…</div>}><Outlet /></Suspense>}>
            <Route index element={<Navigate to="/evaluate" replace />} />
            <Route path="/evaluate" element={<EvaluatePage />} />
            <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
            <Route path="*" element={<Navigate to="/evaluate" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
