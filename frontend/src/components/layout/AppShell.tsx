import {
  Activity,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Database,
  FileCheck2,
  Files,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { getBackendHealth } from '../../services/api'

interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

const navigation: NavigationItem[] = [
  { label: 'Overview', path: '/overview', icon: LayoutDashboard },
  { label: 'Documents', path: '/documents', icon: Files },
  { label: 'Knowledge Base', path: '/knowledge', icon: Database },
  { label: 'Ask TrustRAG', path: '/ask', icon: BookOpen },
  { label: 'Validation Reports', path: '/reports', icon: FileCheck2 },
  { label: 'Pipeline Explorer', path: '/pipeline', icon: Activity },
  { label: 'Evaluation Lab', path: '/evaluations', icon: FlaskConical },
  { label: 'History', path: '/history', icon: ShieldCheck },
]

const pageTitles: Record<string, string> = {
  '/overview': 'Overview',
  '/documents': 'Documents',
  '/knowledge': 'Knowledge Base',
  '/ask': 'Ask TrustRAG',
  '/reports': 'Validation Reports',
  '/pipeline': 'Pipeline Explorer',
  '/evaluations': 'Evaluation Lab',
  '/history': 'History',
  '/settings': 'Settings',
}

export default function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  const title = pageTitles[location.pathname] ?? 'Overview'

  useEffect(() => {
    let active = true
    getBackendHealth()
      .then(() => active && setBackendStatus('online'))
      .catch(() => active && setBackendStatus('offline'))
    return () => {
      active = false
    }
  }, [])

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = search.trim()
    if (query) navigate(`/documents?search=${encodeURIComponent(query)}`)
  }

  return (
    <div className={`app-shell${collapsed ? ' sidebar-collapsed' : ''}${mobileOpen ? ' mobile-nav-open' : ''}`}>
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className="sidebar">
        <div className="brand-row">
          <Link to="/overview" className="brand" aria-label="TrustRAG overview">
            <span className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></span>
            <span className="brand-name">Trust<span>RAG</span></span>
          </Link>
          <button className="icon-button sidebar-collapse" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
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
          <div className="workspace-label">PREFERENCES</div>
          <NavLink to="/settings" onClick={() => setMobileOpen(false)} title={collapsed ? 'Settings' : undefined} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <SettingsIcon size={18} strokeWidth={1.8} /><span>Settings</span>
          </NavLink>
          <a className="nav-link" href="mailto:support@trustrag.local?subject=TrustRAG%20support">
            <CircleHelp size={18} strokeWidth={1.8} /><span>Help & support</span>
          </a>
          <div className="sidebar-user">
            <div className="avatar">TR</div>
            <div className="user-copy"><strong>Research workspace</strong><span>Personal plan</span></div>
            <ChevronDown size={15} className="user-chevron" />
          </div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div>
          </div>
          <div className="topbar-actions">
            <form className="global-search" onSubmit={submitSearch}>
              <Search size={16} aria-hidden="true" />
              <input aria-label="Search documents" placeholder="Search documents..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>/</kbd>
            </form>
            <span className={`backend-pill ${backendStatus}`} title={`Backend ${backendStatus}`}>
              <span className="status-dot" />{backendStatus === 'checking' ? 'Checking API' : backendStatus === 'online' ? 'API connected' : 'API offline'}
            </span>
            <div className="popover-wrap">
              <button className="icon-button notification-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false) }}>
                <Bell size={18} /><span className="notification-dot" />
              </button>
              {showNotifications && <div className="top-popover"><strong>Notifications</strong><p>You’re all caught up.</p></div>}
            </div>
            <div className="popover-wrap">
              <button className="profile-button" aria-label="Open profile menu" aria-expanded={showProfile} onClick={() => { setShowProfile(!showProfile); setShowNotifications(false) }}>
                <span className="avatar avatar-small">TR</span><ChevronDown size={14} />
              </button>
              {showProfile && <div className="top-popover profile-popover"><strong>Research workspace</strong><span>Personal plan</span><Link to="/settings" onClick={() => setShowProfile(false)}>Workspace settings</Link></div>}
            </div>
          </div>
        </header>
        <main className="main-content"><Outlet /></main>
        <footer className="app-footer"><span>TrustRAG <span className="footer-dot">·</span> Evidence-first AI</span><span>Built for transparent research</span></footer>
      </div>
    </div>
  )
}
