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

interface ApiSuccess<T> {
  status: 'success'
  message: string
  data: T
}

function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [apiStatus, setApiStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>(
    'idle',
  )
  const [roles, setRoles] = useState<UserRole[]>([])
  const [rolesError, setRolesError] = useState<string | null>(null)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('Password123!')
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    if (!accessToken) {
      return
    }

    const load = async () => {
      try {
        setApiStatus('loading')
        const res = await fetch('http://localhost:4000/roles', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }
        const body = (await res.json()) as ApiSuccess<UserRole[]>
        setRoles(body.data)
        setApiStatus('ok')
      } catch (err) {
        console.error(err)
        setRolesError('Unable to load roles from backend API')
        setApiStatus('error')
      }
    }

    void load()
  }, [accessToken])

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const body = (await res.json()) as ApiSuccess<{
        accessToken: string
        refreshToken: string
        expiresIn: number
        user: {
          id: string
          username: string
          role: UserRoleCode
          departmentId: string
        }
      }>
      setAccessToken(body.data.accessToken)
    } catch (err) {
      console.error(err)
      setAuthError('Login failed. Check credentials.')
    }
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
                  <button type="submit" className="btn btn-teal w-100">
                    Sign in
                  </button>
                  {authError && <p className="error small mb-0 mt-2">{authError}</p>}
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

export default App
