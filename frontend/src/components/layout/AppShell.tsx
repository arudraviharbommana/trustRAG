import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Menu,
  FlaskConical,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { getBackendHealth } from '../../services/api'

interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

const navigation: NavigationItem[] = [
  { label: 'Evaluate', path: '/evaluate', icon: FlaskConical },
  { label: 'Knowledge Base', path: '/knowledge-base', icon: Database },
]

const pageTitles: Record<string, string> = {
  '/evaluate': 'Evaluate',
  '/knowledge-base': 'Knowledge Base',
}

export default function AppShell() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  const title = pageTitles[location.pathname] ?? 'Evaluate'

  useEffect(() => {
    let active = true
    getBackendHealth()
      .then(() => active && setBackendStatus('online'))
      .catch(() => active && setBackendStatus('offline'))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  return (
    <div className={`app-shell${collapsed ? ' sidebar-collapsed' : ''}${mobileOpen ? ' mobile-nav-open' : ''}`}>
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className="sidebar" id="primary-sidebar">
        <div className="brand-row">
          <Link to="/evaluate" className="brand" aria-label="TrustRAG evaluation workspace" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></span>
            <span className="brand-name">Trust<span>RAG</span></span>
          </Link>
          <button
            className="icon-button sidebar-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!collapsed}
            aria-controls="primary-sidebar"
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation" aria-controls="primary-sidebar"><X size={18} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={() => setMobileOpen(false)} title={collapsed ? label : undefined} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">TR</div>
            <div className="user-copy"><strong>Research workspace</strong><span>Evidence-first evaluation</span></div>
            <ChevronDown size={15} className="user-chevron" />
          </div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileOpen}
              aria-controls="primary-sidebar"
            >
              <Menu size={19} />
            </button>
            <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className={`backend-pill ${backendStatus}`} title={`Backend ${backendStatus}`}>
              <span className="status-dot" />{backendStatus === 'checking' ? 'Checking API' : backendStatus === 'online' ? 'API connected' : 'API offline'}
            </span>
          </div>
        </header>
        <main className="main-content"><Outlet /></main>
        <footer className="app-footer"><span>TrustRAG <span className="footer-dot">·</span> Evidence-first AI</span><span>Built for transparent research</span></footer>
      </div>
    </div>
  )
}
