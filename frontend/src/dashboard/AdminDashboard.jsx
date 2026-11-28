
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const token = sessionStorage.getItem('adminToken')

  const [admin, setAdmin] = useState(null)

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    pendingRegistrations: 0
  })

  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const [filter, setFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [activePage, setActivePage] = useState('overview')
  const [selectedRegistration, setSelectedRegistration] = useState(null)

  // LOAD DASHBOARD DATA
  const loadDashboard = async () => {
    try {
      setError('')

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [profileRes, statsRes, registrationsRes] =
        await Promise.all([
          fetch('http://localhost:5000/api/admin/me', { headers }),
          fetch('http://localhost:5000/api/admin/stats', { headers }),
          fetch('http://localhost:5000/api/admin/registrations', { headers })
        ])

      if (
        [profileRes, statsRes, registrationsRes].some(
          res => res.status === 401 || res.status === 403
        )
      ) {
        sessionStorage.removeItem('adminToken')
        sessionStorage.removeItem('admin')
        navigate('/admin/login')
        return
      }

      if (!profileRes.ok || !statsRes.ok || !registrationsRes.ok) {
        throw new Error('Could not load dashboard data.')
      }

      const profileData = await profileRes.json()
      const statsData = await statsRes.json()
      const registrationsData = await registrationsRes.json()

      setAdmin(profileData.admin)
      setStats(statsData)
      setRegistrations(registrationsData.registrations || [])

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // CHECK ADMIN LOGIN
  useEffect(() => {
    if (!token) {
      navigate('/admin/login')
      return
    }

    loadDashboard()
  }, [])

  // APPROVE OR REJECT REGISTRATION
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id)
      setError('')

      const response = await fetch(
        `http://localhost:5000/api/admin/registrations/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Could not update registration.'
        )
      }

      await loadDashboard()

    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  // ADMIN LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem('adminToken')
    sessionStorage.removeItem('admin')
    navigate('/admin/login')
  }

  // SEARCH AND FILTER REGISTRATIONS
  const filteredRegistrations = registrations.filter(item => {
    const matchesStatus =
      filter === 'All' || item.status === filter

    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      (item.student_name || '').toLowerCase().includes(search) ||
      (item.student_email || '').toLowerCase().includes(search) ||
      (item.event_name || '').toLowerCase().includes(search)

    return matchesStatus && matchesSearch
  })

  if (loading) {
    return (
      <div className="admin-loading">
        Loading admin dashboard...
      </div>
    )
  }

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-sidebar-brand">
          <div className="admin-sidebar-logo">CF</div>

          <div>
            <h2>
              CSE FEST <span>2026</span>
            </h2>
            <small>ADMIN PANEL</small>
          </div>
        </div>

        <nav className="admin-sidebar-nav">

          <a
            href="#overview"
            className={activePage === 'overview' ? 'active' : ''}
            onClick={e => {
              e.preventDefault()
              setActivePage('overview')
            }}
          >
            Overview
          </a>

          <a
            href="#registrations"
            className={activePage === 'registrations' ? 'active' : ''}
            onClick={e => {
              e.preventDefault()
              setActivePage('registrations')
            }}
          >
            Registrations
          </a>

        </nav>

        <button
          className="admin-logout-button"
          onClick={handleLogout}
        >
          Log Out
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* HEADER */}
        <header className="admin-topbar">

          <div>
            <p>
              ADMINISTRATION / {activePage.toUpperCase()}
            </p>

            <h1>
              {activePage === 'overview'
                ? 'Dashboard'
                : 'Registrations'}
            </h1>
          </div>

          <div className="admin-welcome">
            <span>Administrator</span>
            <strong>{admin?.name || 'Admin'}</strong>
          </div>

        </header>

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* OVERVIEW PAGE */}
        {activePage === 'overview' && (

          <section className="admin-overview">

            <h2>Overview</h2>

            <p className="admin-section-description">
              Here's what's happening with CSE FEST 2026.
            </p>

            <div className="admin-stat-grid">

              <div className="admin-stat-card">
                <span>Total Students</span>
                <strong>{stats.totalStudents}</strong>
                <small>Registered student accounts</small>
              </div>

              <div className="admin-stat-card">
                <span>Total Events</span>
                <strong>{stats.totalEvents}</strong>
                <small>Available fest events</small>
              </div>

              <div className="admin-stat-card">
                <span>Total Registrations</span>
                <strong>{stats.totalRegistrations}</strong>
                <small>All event registrations</small>
              </div>

              <div className="admin-stat-card pending-stat">
                <span>Pending Requests</span>
                <strong>{stats.pendingRegistrations}</strong>
                <small>Waiting for your decision</small>
              </div>

            </div>

          </section>

        )}

        {/* REGISTRATIONS PAGE */}
        {activePage === 'registrations' && (

          <section className="admin-registrations">

            <div className="admin-registration-heading">

              <div>
                <h2>Event Registrations</h2>

                <p className="admin-section-description">
                  Review and manage student registration requests.
                </p>
              </div>

              {/* SEARCH AND FILTER */}
              <div className="admin-registration-controls">

                <div className="admin-search-wrapper">
                  <span className="admin-search-icon">⌕</span>

                  <input
                    type="text"
                    className="admin-search-input"
                    placeholder="Search student or event..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                >
                  <option value="All">All Registrations</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>

              </div>

            </div>

            {/* REGISTRATION COUNT */}
            <div className="admin-results-count">
              Showing {filteredRegistrations.length} of {registrations.length} registrations
            </div>

            {/* EMPTY STATE */}
            {filteredRegistrations.length === 0 ? (

              <div className="admin-empty">
                <h3>No registrations found</h3>
                <p>
                  Try another search term or change the status filter.
                </p>
              </div>

            ) : (

              /* REGISTRATION TABLE */
              <div className="admin-table-wrapper">

                <table className="admin-registration-table">

                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Event</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredRegistrations.map(item => (

                      <tr key={item.id}>

                        <td>
                          <strong>{item.student_name}</strong>
                          <small>{item.student_email}</small>
                          <small>
                            {item.department || 'Department not provided'}
                          </small>
                        </td>

                        <td>{item.event_name}</td>

                        <td>{item.participation_type}</td>

                        <td>
                          {new Date(
                            item.registered_at
                          ).toLocaleDateString()}
                        </td>

                        <td>
                          <span
                            className={`admin-status ${item.status.toLowerCase()}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* ACTION BUTTONS */}
                       <td>
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      minWidth: '180px'
    }}
  >
    <button
      type="button"
      onClick={() => setSelectedRegistration(item)}
      style={{
        display: 'inline-block',
        visibility: 'visible',
        opacity: 1,
        padding: '8px 12px',
        backgroundColor: '#263750',
        color: '#ffffff',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        whiteSpace: 'nowrap'
      }}
    >
      View Details
    </button>

    {item.status === 'Pending' ? (
      <>
        <button
          className="approve-button"
          disabled={updatingId === item.id}
          onClick={() => updateStatus(item.id, 'Approved')}
        >
          {updatingId === item.id ? 'Updating...' : 'Approve'}
        </button>

        <button
          className="reject-button"
          disabled={updatingId === item.id}
          onClick={() => updateStatus(item.id, 'Rejected')}
        >
          {updatingId === item.id ? 'Updating...' : 'Reject'}
        </button>
      </>
    ) : (
      <span className="admin-no-action">Reviewed</span>
    )}
  </div>
</td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}

        {/* REGISTRATION DETAILS POPUP */}
        {selectedRegistration && (
          <div
            className="details-modal-overlay"
            onClick={() => setSelectedRegistration(null)}
          >
            <div
              className="details-modal"
              onClick={e => e.stopPropagation()}
            >

              <div className="details-modal-header">
                <div>
                  <span className="details-modal-label">
                    CSE FEST 2026
                  </span>
                  <h2>Registration Details</h2>
                </div>

                <button
                  type="button"
                  className="details-modal-close"
                  onClick={() => setSelectedRegistration(null)}
                >
                  ×
                </button>
              </div>

              <div className="details-modal-body">

                <div className="details-student-heading">
                  <div className="details-avatar">
                    {(selectedRegistration.student_name || 'S')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>{selectedRegistration.student_name}</h3>
                    <p>{selectedRegistration.student_email}</p>
                  </div>
                </div>

                <div className="details-section">
                  <h4>Student Information</h4>

                  <div className="details-grid">

                    <div className="details-item">
                      <span>Student ID</span>
                      <strong>
                        {selectedRegistration.student_identifier || 'Not provided'}
                      </strong>
                    </div>

                    <div className="details-item">
                      <span>Phone Number</span>
                      <strong>
                        {selectedRegistration.phone || 'Not provided'}
                      </strong>
                    </div>

                    <div className="details-item">
                      <span>Email Address</span>
                      <strong>{selectedRegistration.student_email}</strong>
                    </div>

                    <div className="details-item">
                      <span>Department</span>
                      <strong>
                        {selectedRegistration.department || 'Not provided'}
                      </strong>
                    </div>

                  </div>
                </div>

                <div className="details-section">
                  <h4>Event Information</h4>

                  <div className="details-grid">

                    <div className="details-item">
                      <span>Event Name</span>
                      <strong>{selectedRegistration.event_name}</strong>
                    </div>

                    <div className="details-item">
                      <span>Participation Type</span>
                      <strong>{selectedRegistration.participation_type}</strong>
                    </div>

                    <div className="details-item">
                      <span>Registration ID</span>
                      <strong>#{selectedRegistration.id}</strong>
                    </div>

                    <div className="details-item">
                      <span>Registration Date</span>
                      <strong>
                        {new Date(
                          selectedRegistration.registered_at
                        ).toLocaleString()}
                      </strong>
                    </div>

                  </div>
                </div>

                <div className="details-status-row">
                  <span>Registration Status</span>

                  <span className={`admin-status ${selectedRegistration.status.toLowerCase()}`}>
                    {selectedRegistration.status}
                  </span>
                </div>

              </div>

              <div className="details-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedRegistration(null)}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  )
}

export default AdminDashboard
