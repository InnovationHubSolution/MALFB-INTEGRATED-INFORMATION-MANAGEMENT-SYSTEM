import './App.css'
import { useEffect, useState } from 'react'

type UserRoleCode =
  | 'ROLE_SYSADMIN'
  | 'ROLE_MINISTER'
  | 'ROLE_DG'
  | 'ROLE_DIRECTOR'
  | 'ROLE_PM'
  | 'ROLE_PROCUREMENT'
  | 'ROLE_WAREHOUSE'
  | 'ROLE_ME'
  | 'ROLE_INSTITUTION'
  | 'ROLE_USER'

interface UserRole {
  name: string
  code: UserRoleCode
  description: string
}

interface SessionUser {
  id: string
  username: string
  role: UserRoleCode
  departmentId: string
}

interface ApiSuccess<T> {
  status: 'success'
  message: string
  data: T
}

interface ApiErrorBody {
  message?: string
}

interface NfiSummary {
  totalItems: number
  totalWarehouses: number
  lowStockAlerts: number
  pendingIssueRequests: number
}

interface ProjectRow {
  project_id: number
  project_title: string
  status: string
  province: string | null
}

interface ProcurementRow {
  request_id: number
  justification: string
  status: string
  total_estimate: string | null
}

type Section = 'overview' | 'inventory' | 'procurement' | 'projects' | 'roles'

const ROLE_NAMES: Record<UserRoleCode, string> = {
  ROLE_SYSADMIN: 'System Administrator',
  ROLE_MINISTER: 'Minister',
  ROLE_DG: 'Director General',
  ROLE_DIRECTOR: 'Department Director',
  ROLE_PM: 'Project Manager',
  ROLE_PROCUREMENT: 'Procurement Officer',
  ROLE_WAREHOUSE: 'Warehouse Officer',
  ROLE_ME: 'M&E Officer',
  ROLE_INSTITUTION: 'Institution',
  ROLE_USER: 'User',
}

const API_BASE = 'http://localhost:4000'

function readStoredUser(): SessionUser | null {
  const raw = sessionStorage.getItem('malfb_user')
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionUser
  } catch {
    return null
  }
}

async function apiGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null
    throw new Error(body?.message ?? `HTTP ${res.status}`)
  }
  const body = (await res.json()) as ApiSuccess<T>
  return body.data
}

function App() {
  const [accessToken, setAccessToken] = useState<string | null>(
    () => sessionStorage.getItem('malfb_token'),
  )
  const [user, setUser] = useState<SessionUser | null>(() => readStoredUser())
  const [section, setSection] = useState<Section>('overview')
  const [apiStatus, setApiStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>(
    'idle',
  )
  const [roles, setRoles] = useState<UserRole[]>([])
  const [rolesError, setRolesError] = useState<string | null>(null)
  const [nfi, setNfi] = useState<NfiSummary | null>(null)
  const [projects, setProjects] = useState<ProjectRow[] | null>(null)
  const [procurement, setProcurement] = useState<ProcurementRow[] | null>(null)
  const [dataNote, setDataNote] = useState<string | null>(null)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('Password123!')
  const [authError, setAuthError] = useState<string | null>(null)
  const [signingIn, setSigningIn] = useState(false)

  useEffect(() => {
    if (!accessToken) {
      return
    }

    const load = async () => {
      try {
        setApiStatus('loading')
        setRolesError(null)
        const roleRows = await apiGet<UserRole[]>('/roles', accessToken)
        setRoles(roleRows)
        setApiStatus('ok')
      } catch (err) {
        console.error(err)
        setRolesError('Unable to load roles from backend API')
        setApiStatus('error')
      }

      const [nfiResult, projectResult, procurementResult] = await Promise.allSettled([
        apiGet<NfiSummary>('/api/v1/nfi/dashboard', accessToken),
        apiGet<ProjectRow[]>('/api/v1/projects?per_page=8', accessToken),
        apiGet<ProcurementRow[]>('/api/v1/procurement/requests?per_page=8', accessToken),
      ])

      const nfiData = nfiResult.status === 'fulfilled' ? nfiResult.value : null
      const projectData = projectResult.status === 'fulfilled' ? projectResult.value : null
      const procurementData =
        procurementResult.status === 'fulfilled' ? procurementResult.value : null
      setNfi(nfiData)
      setProjects(projectData)
      setProcurement(procurementData)
      if (!nfiData && !projectData && !procurementData) {
        setDataNote(
          'You are signed in. Module records need PostgreSQL, which is not connected yet.',
        )
      } else {
        setDataNote(null)
      }
    }

    void load()
  }, [accessToken])

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    setSigningIn(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as ApiErrorBody | null
        throw new Error(body?.message ?? 'Login failed. Check credentials.')
      }
      const body = (await res.json()) as ApiSuccess<{
        accessToken: string
        refreshToken: string
        expiresIn: number
        user: SessionUser
      }>
      sessionStorage.setItem('malfb_token', body.data.accessToken)
      sessionStorage.setItem('malfb_user', JSON.stringify(body.data.user))
      setAccessToken(body.data.accessToken)
      setUser(body.data.user)
      setSection('overview')
      window.scrollTo({ top: 0 })
    } catch (err) {
      console.error(err)
      if (err instanceof TypeError) {
        setAuthError('Cannot reach the API. The backend on port 4000 is not running.')
      } else {
        setAuthError(err instanceof Error ? err.message : 'Login failed. Check credentials.')
      }
    } finally {
      setSigningIn(false)
    }
  }

  const handleSignOut = () => {
    sessionStorage.removeItem('malfb_token')
    sessionStorage.removeItem('malfb_user')
    setAccessToken(null)
    setUser(null)
    setRoles([])
    setNfi(null)
    setProjects(null)
    setProcurement(null)
    setDataNote(null)
    setApiStatus('idle')
  }

  if (accessToken && user) {
    return (
      <Workspace
        user={user}
        section={section}
        onSection={setSection}
        onSignOut={handleSignOut}
        apiStatus={apiStatus}
        roles={roles}
        rolesError={rolesError}
        nfi={nfi}
        projects={projects}
        procurement={procurement}
        dataNote={dataNote}
      />
    )
  }

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg navbar-light bg-white app-navbar">
        <div className="container">
          <span className="navbar-brand d-flex align-items-center gap-2 fw-bold text-teal">
            <img src="/malfb-logo.png" alt="MALFB logo" className="app-logo" />
            <span>MALFB IMS</span>
          </span>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link active" href="#features">
                  Features
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#modules">
                  Modules
                </a>
              </li>
            </ul>
            {!accessToken && (
              <button
                className="btn btn-teal"
                type="button"
                onClick={() => {
                  document
                    .getElementById('login-section')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </nav>

      <main>
        <section className="hero-section">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-7 mb-4 mb-lg-0">
                <div className="hero-logo-wrapper">
                  <img
                    src="/malfb-logo.png"
                    alt="MALFB logo"
                    className="hero-logo"
                  />
                </div>
                <h1 className="hero-title mb-3">
                  Integrated Information Management for Agriculture and Food Security
                </h1>
                <p className="hero-subtitle mb-4">
                  Unified dashboards for projects, procurement, NFI inventory, meetings,
                  and performance tracking across MALFB.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    className="btn btn-light me-2 mb-2"
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('login-section')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Access system
                  </button>
                  <button
                    className="btn btn-outline-light mb-2"
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('modules')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    View key modules
                  </button>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="hero-card">
                  <h5 className="mb-3">Secure sign in</h5>
                  <p className="small mb-3">
                    Role-based access, JWT authentication, and detailed audit logging
                    keep sensitive data protected.
                  </p>
                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex align-items-center">
                      <span className="badge bg-success me-2">Password policy</span>
                      <span className="small">Strong, 10+ characters, lockout & OTP reset</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="badge bg-primary me-2">TLS</span>
                      <span className="small">Designed for HTTPS-only deployments</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section-light">
          <div className="container">
            <div className="row g-4">
              <div className="col-md-4">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="feature-icon mb-3">
                      <span className="bi bi-speedometer2" />
                    </div>
                    <h5 className="card-title">Ministerial dashboard</h5>
                    <p className="card-text small">
                      Single-pane view of KPIs, project status, procurement pipeline, and
                      NFI stock risks for senior leadership.
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="feature-icon mb-3">
                      <span className="bi bi-diagram-3" />
                    </div>
                    <h5 className="card-title">Integrated modules</h5>
                    <p className="card-text small">
                      Procurement, projects, inventory, meetings, and food supply tracking
                      share common users, roles, and departments.
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="feature-icon mb-3">
                      <span className="bi bi-shield-lock" />
                    </div>
                    <h5 className="card-title">Compliance & audit</h5>
                    <p className="card-text small">
                      Every data change is logged with user, action, and before/after
                      values to support audits and governance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="modules" className="section-muted">
          <div className="container">
            <h2 className="h4 mb-3">Core modules</h2>
            <p className="text-muted small mb-4">
              The system is organised into specialised modules that share a common
              security and data model.
            </p>
            <div className="row g-3">
              <div className="col-md-3 col-6">
                <div className="border rounded p-3 h-100 bg-white">
                  <strong>NFI Inventory</strong>
                  <p className="small mb-0">Items, warehouses, stock, and issue requests.</p>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="border rounded p-3 h-100 bg-white">
                  <strong>Procurement</strong>
                  <p className="small mb-0">Requests, approvals, vendors, purchase orders.</p>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="border rounded p-3 h-100 bg-white">
                  <strong>Projects</strong>
                  <p className="small mb-0">Milestones, funding, risk tracking.</p>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="border rounded p-3 h-100 bg-white">
                  <strong>Meetings & Tasks</strong>
                  <p className="small mb-0">Executive actions, deadlines, escalations.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="login-section" className="section-light">
          <div className="container">
            <div className="row g-4">
              <div className="col-lg-5">
                <h2 className="h4 mb-3">Sign in to MALFB IMS</h2>
                <p className="small text-muted mb-3">
                  Use your assigned username and password. Access is restricted by role
                  and department.
                </p>
                <form onSubmit={handleLogin} className="card shadow-sm border-0 p-3">
                  <div className="mb-3">
                    <label className="form-label">
                      Username
                      <input
                        className="form-control"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                      />
                    </label>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      Password
                      <input
                        className="form-control"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                    </label>
                  </div>
                  <button type="submit" className="btn btn-teal w-100" disabled={signingIn}>
                    {signingIn ? 'Signing in…' : 'Sign in'}
                  </button>
                  {authError && <p className="error small mb-0 mt-2">{authError}</p>}
                  <p className="small text-muted mb-0 mt-3">
                    Demo account: <strong>admin</strong> / <strong>Password123!</strong>
                  </p>
                </form>
              </div>

              <div className="col-lg-7">
                <h3 className="h5 mb-3">Role-based access overview</h3>
                {accessToken ? (
                  <div className="card border-0 shadow-sm">
                    <div className="card-body">
                      <p className="small mb-2">
                        <strong>API state:</strong> {apiStatus}
                      </p>
                      {rolesError && <p className="error small mb-0">{rolesError}</p>}
                      {!rolesError && roles.length === 0 && apiStatus === 'loading' && (
                        <p className="small mb-0">Loading roles…</p>
                      )}
                      {!rolesError && roles.length > 0 && (
                        <div className="table-responsive">
                          <table className="table table-sm align-middle roles-table mb-0">
                            <thead>
                              <tr>
                                <th>Role</th>
                                <th>Code</th>
                                <th>Description</th>
                              </tr>
                            </thead>
                            <tbody>
                              {roles.map((role) => (
                                <tr key={role.code}>
                                  <td>{role.name}</td>
                                  <td>
                                    <code>{role.code}</code>
                                  </td>
                                  <td>{role.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="small text-muted">
                    After signing in, your access will be tailored based on your assigned
                    role, from ministerial dashboards to warehouse or procurement modules.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

function Workspace(props: {
  user: SessionUser
  section: Section
  onSection: (section: Section) => void
  onSignOut: () => void
  apiStatus: 'idle' | 'loading' | 'ok' | 'error'
  roles: UserRole[]
  rolesError: string | null
  nfi: NfiSummary | null
  projects: ProjectRow[] | null
  procurement: ProcurementRow[] | null
  dataNote: string | null
}) {
  const {
    user,
    section,
    onSection,
    onSignOut,
    apiStatus,
    roles,
    rolesError,
    nfi,
    projects,
    procurement,
    dataNote,
  } = props
  const links: { id: Section; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'inventory', label: 'NFI inventory' },
    { id: 'procurement', label: 'Procurement' },
    { id: 'projects', label: 'Projects' },
    { id: 'roles', label: 'Roles' },
  ]

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand bg-white app-navbar">
        <div className="container">
          <span className="navbar-brand d-flex align-items-center gap-2 fw-bold text-teal mb-0">
            <img src="/malfb-logo.png" alt="MALFB logo" className="app-logo" />
            <span>MALFB IMS</span>
          </span>
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="text-end">
              <div className="fw-semibold">{user.username}</div>
              <div className="small text-muted">{ROLE_NAMES[user.role]}</div>
            </div>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="workspace">
        <div className="container">
          <h1 className="h3 mb-1">Welcome, {user.username}</h1>
          <p className="text-muted mb-3">
            You are signed in to the ministry system as {ROLE_NAMES[user.role]} ({user.departmentId}).
          </p>
          {dataNote && <div className="alert alert-warning">{dataNote}</div>}

          <ul className="nav module-nav gap-2 mb-4 flex-wrap">
            {links.map((link) => (
              <li className="nav-item" key={link.id}>
                <button
                  type="button"
                  className={`nav-link ${section === link.id ? 'active' : ''}`}
                  onClick={() => onSection(link.id)}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          {section === 'overview' && (
            <div className="row g-3">
              <div className="col-6 col-lg-3">
                <div className="stat-card">
                  <span className="small text-muted">NFI items</span>
                  <strong>{nfi ? nfi.totalItems : '—'}</strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="stat-card">
                  <span className="small text-muted">Warehouses</span>
                  <strong>{nfi ? nfi.totalWarehouses : '—'}</strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="stat-card">
                  <span className="small text-muted">Projects</span>
                  <strong>{projects ? projects.length : '—'}</strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="stat-card">
                  <span className="small text-muted">Procurement requests</span>
                  <strong>{procurement ? procurement.length : '—'}</strong>
                </div>
              </div>
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <h2 className="h5">Session</h2>
                    <p className="mb-1">API state: {apiStatus}</p>
                    <p className="mb-0 small text-muted">
                      Low-stock alerts: {nfi ? nfi.lowStockAlerts : 'unavailable'} · Pending issues:{' '}
                      {nfi ? nfi.pendingIssueRequests : 'unavailable'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'inventory' && (
            <ModulePanel
              title="NFI inventory"
              empty="No inventory summary is available until the database is connected."
              ready={nfi !== null}
            >
              {nfi && (
                <ul className="mb-0">
                  <li>{nfi.totalItems} items</li>
                  <li>{nfi.totalWarehouses} warehouses</li>
                  <li>{nfi.lowStockAlerts} low-stock alerts</li>
                  <li>{nfi.pendingIssueRequests} pending issue requests</li>
                </ul>
              )}
            </ModulePanel>
          )}

          {section === 'procurement' && (
            <ModulePanel
              title="Procurement"
              empty="No procurement requests are available until the database is connected."
              ready={procurement !== null}
            >
              {procurement && procurement.length === 0 && <p className="mb-0">No requests yet.</p>}
              {procurement && procurement.length > 0 && (
                <RecordTable
                  headers={['Request', 'Status', 'Estimate']}
                  rows={procurement.map((row) => [
                    row.justification,
                    row.status,
                    row.total_estimate ?? '—',
                  ])}
                />
              )}
            </ModulePanel>
          )}

          {section === 'projects' && (
            <ModulePanel
              title="Projects"
              empty="No projects are available until the database is connected."
              ready={projects !== null}
            >
              {projects && projects.length === 0 && <p className="mb-0">No projects yet.</p>}
              {projects && projects.length > 0 && (
                <RecordTable
                  headers={['Project', 'Status', 'Province']}
                  rows={projects.map((row) => [
                    row.project_title,
                    row.status,
                    row.province ?? '—',
                  ])}
                />
              )}
            </ModulePanel>
          )}

          {section === 'roles' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h2 className="h5">Role-based access</h2>
                {rolesError && <p className="error">{rolesError}</p>}
                {apiStatus === 'loading' && <p>Loading roles…</p>}
                {roles.length > 0 && (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle roles-table mb-0">
                      <thead>
                        <tr>
                          <th>Role</th>
                          <th>Code</th>
                          <th>Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {roles.map((role) => (
                          <tr key={role.code}>
                            <td>{role.name}</td>
                            <td>
                              <code>{role.code}</code>
                            </td>
                            <td>{role.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function ModulePanel(props: {
  title: string
  empty: string
  ready: boolean
  children: React.ReactNode
}) {
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h5">{props.title}</h2>
        {props.ready ? props.children : <p className="mb-0 text-muted">{props.empty}</p>}
      </div>
    </div>
  )
}

function RecordTable(props: { headers: string[]; rows: string[][] }) {
  return (
    <div className="table-responsive">
      <table className="table table-sm align-middle mb-0">
        <thead>
          <tr>
            {props.headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App
