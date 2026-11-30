
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const token = sessionStorage.getItem('adminToken')
  const API_URL = import.meta.env.VITE_API_URL

  const [admin, setAdmin] = useState(null)

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    pendingRegistrations: 0
  })

  const [registrations, setRegistrations] = useState([])
  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [savingEvent, setSavingEvent] = useState(false)

  const [filter, setFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [activePage, setActivePage] = useState('overview')
  const [selectedRegistration, setSelectedRegistration] = useState(null)

  const emptyEventForm = {
    name: '',
    description: '',
    icon: '',
    fee: '0',
    participation_type: 'Individual',
    rules: '',
    schedule: '',
    prize: ''
  }

  const [eventForm, setEventForm] = useState(emptyEventForm)
  const [editingEventId, setEditingEventId] = useState(null)
  const [showEventForm, setShowEventForm] = useState(false)

  // LOAD DASHBOARD DATA
  const loadDashboard = async () => {
    try {
      setError('')

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [
        profileRes,
        statsRes,
        registrationsRes,
        eventsRes
      ] = await Promise.all([
        fetch(`${API_URL}/api/admin/me`, { headers }),
        fetch(`${API_URL}/api/admin/stats`, { headers }),
        fetch(`${API_URL}/api/admin/registrations`, { headers }),
        fetch(`${API_URL}/api/admin/events`, { headers })
      ])

      const responses = [
        profileRes,
        statsRes,
        registrationsRes,
        eventsRes
      ]

      if (
        responses.some(
          res => res.status === 401 || res.status === 403
        )
      ) {
        sessionStorage.removeItem('adminToken')
        sessionStorage.removeItem('admin')
        navigate('/admin/login')
        return
      }

      if (responses.some(res => !res.ok)) {
        throw new Error('Could not load dashboard data.')
      }

      const profileData = await profileRes.json()
      const statsData = await statsRes.json()
      const registrationsData = await registrationsRes.json()
      const eventsData = await eventsRes.json()

      setAdmin(profileData.admin)
      setStats(statsData)
      setRegistrations(registrationsData.registrations || [])
      setEvents(eventsData.events || [])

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
      setSuccess('')

      const response = await fetch(
        `${API_URL}/api/admin/registrations/${id}/status`,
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

      setSuccess(`Registration ${status.toLowerCase()} successfully.`)
      await loadDashboard()

    } catch (err) {
      setError(err.message || 'Could not update registration.')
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

  // OPEN ADD EVENT FORM
  const openAddEventForm = () => {
    setEditingEventId(null)
    setEventForm(emptyEventForm)
    setShowEventForm(true)
    setError('')
    setSuccess('')
  }

  // OPEN EDIT EVENT FORM
  const openEditEventForm = event => {
    setEditingEventId(event.id)

    setEventForm({
      name: event.name || '',
      description: event.description || '',
      icon: event.icon || '',
      fee: String(event.fee ?? 0),
      participation_type: event.participation_type || 'Individual',
      rules: Array.isArray(event.rules)
        ? event.rules.join('\n')
        : '',
      schedule: event.schedule || '',
      prize: event.prize || ''
    })

    setShowEventForm(true)
    setError('')
    setSuccess('')
  }

  // HANDLE EVENT FORM INPUTS
  const handleEventInput = e => {
    const { name, value } = e.target

    setEventForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // ADD OR UPDATE EVENT
  const saveEvent = async e => {
    e.preventDefault()

    try {
      setSavingEvent(true)
      setError('')
      setSuccess('')

      const fee = Number(eventForm.fee)

      if (!Number.isFinite(fee) || fee < 0) {
        throw new Error('Please enter a valid event fee.')
      }

      const rules = eventForm.rules
        .split('\n')
        .map(rule => rule.trim())
        .filter(Boolean)

      const payload = {
        name: eventForm.name.trim(),
        description: eventForm.description.trim(),
        icon: eventForm.icon.trim(),
        fee,
        participation_type: eventForm.participation_type,
        rules,
        schedule: eventForm.schedule.trim(),
        prize: eventForm.prize.trim()
      }

      if (!payload.name) {
        throw new Error('Event name is required.')
      }

      const isEditing = editingEventId !== null

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/events/${editingEventId}`
          : `${API_URL}/api/admin/events`,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not save event.')
      }

      setShowEventForm(false)
      setEditingEventId(null)
      setEventForm(emptyEventForm)

      setSuccess(
        isEditing
          ? 'Event updated successfully.'
          : 'Event created successfully.'
      )

      await loadDashboard()

    } catch (err) {
      setError(err.message || 'Could not save event.')
    } finally {
      setSavingEvent(false)
    }
  }

  // DELETE EVENT
  const deleteEvent = async id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_URL}/api/admin/events/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete event.')
      }

      setSuccess('Event deleted successfully.')
      await loadDashboard()

    } catch (err) {
      setError(err.message || 'Could not delete event.')
    }
  }

  // ARCHIVE OR RESTORE EVENT
  const toggleArchiveEvent = async (id, isArchived) => {
    const action = isArchived ? 'restore' : 'archive'

    const confirmed = window.confirm(
      isArchived
        ? 'Are you sure you want to restore this event?'
        : 'Are you sure you want to archive this event?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_URL}/api/admin/events/${id}/${action}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || `Could not ${action} event.`
        )
      }

      setSuccess(
        isArchived
          ? 'Event restored successfully.'
          : 'Event archived successfully.'
      )

      await loadDashboard()

    } catch (err) {
      setError(err.message || `Could not ${action} event.`)
    }
  }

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
              setError('')
              setSuccess('')
            }}
          >
            Overview
          </a>

          <a
            href="#events"
            className={activePage === 'events' ? 'active' : ''}
            onClick={e => {
              e.preventDefault()
              setActivePage('events')
              setShowEventForm(false)
              setError('')
              setSuccess('')
            }}
          >
            Event Management
          </a>

          <a
            href="#registrations"
            className={activePage === 'registrations' ? 'active' : ''}
            onClick={e => {
              e.preventDefault()
              setActivePage('registrations')
              setError('')
              setSuccess('')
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
                : activePage === 'events'
                  ? 'Event Management'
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

        {success && (
          <div
            style={{
              padding: '12px 16px',
              marginBottom: '18px',
              background: '#e8f7ed',
              color: '#176b36',
              borderRadius: '8px'
            }}
          >
            {success}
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

        {/* EVENT MANAGEMENT PAGE */}
        {activePage === 'events' && (

          <section className="admin-events">

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                flexWrap: 'wrap',
                marginBottom: '24px'
              }}
            >
              <div>
                <h2>Manage Events</h2>

                <p className="admin-section-description">
                  Create, update, archive, restore, and remove CSE FEST events.
                </p>
              </div>

              {!showEventForm && (
                <button
                  type="button"
                  onClick={openAddEventForm}
                  style={{
                    padding: '11px 18px',
                    background: '#263750',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '7px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  + Add New Event
                </button>
              )}
            </div>

            {/* ADD / EDIT EVENT FORM */}
            {showEventForm && (

              <form
                onSubmit={saveEvent}
                style={{
                  background: '#fff',
                  padding: '24px',
                  borderRadius: '12px',
                  marginBottom: '28px',
                  border: '1px solid #e2e8f0'
                }}
              >

                <h3 style={{ marginTop: 0 }}>
                  {editingEventId ? 'Edit Event' : 'Add New Event'}
                </h3>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '16px'
                  }}
                >

                  <label>
                    Event Name *
                    <input
                      type="text"
                      name="name"
                      value={eventForm.name}
                      onChange={handleEventInput}
                      placeholder="e.g. Programming Contest"
                      required
                      style={eventInputStyle}
                    />
                  </label>

                  <label>
                    Event Icon
                    <input
                      type="text"
                      name="icon"
                      value={eventForm.icon}
                      onChange={handleEventInput}
                      placeholder="e.g. 💻 or an icon URL"
                      style={eventInputStyle}
                    />
                  </label>

                  <label>
                    Registration Fee
                    <input
                      type="number"
                      name="fee"
                      value={eventForm.fee}
                      onChange={handleEventInput}
                      min="0"
                      step="0.01"
                      required
                      style={eventInputStyle}
                    />
                  </label>

                  <label>
                    Participation Type *
                    <select
                      name="participation_type"
                      value={eventForm.participation_type}
                      onChange={handleEventInput}
                      required
                      style={eventInputStyle}
                    >
                      <option value="Individual">Individual</option>
                      <option value="Team">Team</option>
                      <option value="Individual and Team">
                        Individual and Team
                      </option>
                    </select>
                  </label>

                  <label>
                    Schedule
                    <input
                      type="text"
                      name="schedule"
                      value={eventForm.schedule}
                      onChange={handleEventInput}
                      placeholder="e.g. Day 1, 10:00 AM"
                      style={eventInputStyle}
                    />
                  </label>

                  <label>
                    Prize
                    <input
                      type="text"
                      name="prize"
                      value={eventForm.prize}
                      onChange={handleEventInput}
                      placeholder="e.g. Prize pool: ৳10,000"
                      style={eventInputStyle}
                    />
                  </label>

                </div>

                <label style={{ display: 'block', marginTop: '16px' }}>
                  Description
                  <textarea
                    name="description"
                    value={eventForm.description}
                    onChange={handleEventInput}
                    rows="4"
                    placeholder="Describe the event..."
                    style={eventTextareaStyle}
                  />
                </label>

                <label style={{ display: 'block', marginTop: '16px' }}>
                  Rules
                  <textarea
                    name="rules"
                    value={eventForm.rules}
                    onChange={handleEventInput}
                    rows="5"
                    placeholder={'Write one rule per line.\nExample:\nParticipants must register before the deadline.\nAll participants must follow the event guidelines.'}
                    style={eventTextareaStyle}
                  />
                  <small style={{ color: '#64748b' }}>
                    Write each rule on a separate line.
                  </small>
                </label>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    marginTop: '20px',
                    flexWrap: 'wrap'
                  }}
                >
                  <button
                    type="submit"
                    disabled={savingEvent}
                    style={primaryButtonStyle}
                  >
                    {savingEvent
                      ? 'Saving...'
                      : editingEventId
                        ? 'Update Event'
                        : 'Create Event'}
                  </button>

                  <button
                    type="button"
                    disabled={savingEvent}
                    onClick={() => {
                      setShowEventForm(false)
                      setEditingEventId(null)
                      setEventForm(emptyEventForm)
                      setError('')
                    }}
                    style={secondaryButtonStyle}
                  >
                    Cancel
                  </button>
                </div>

              </form>

            )}

            {/* EVENT COUNT */}
            <p className="admin-results-count">
              {events.length} event{events.length !== 1 ? 's' : ''} in management
            </p>

            {/* EMPTY EVENTS */}
            {events.length === 0 ? (

              <div className="admin-empty">
                <h3>No events have been created yet</h3>
                <p>
                  Select "Add New Event" to create your first fest event.
                </p>
              </div>

            ) : (

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '18px'
                }}
              >

                {events.map(event => (

                  <article
                    key={event.id}
                    style={{
                      background: '#fff',
                      border: event.is_archived
                        ? '1px solid #f2b8b5'
                        : '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '20px',
                      minWidth: 0,
                      opacity: event.is_archived ? 0.85 : 1
                    }}
                  >

                    {event.is_archived && (
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '5px 10px',
                          marginBottom: '12px',
                          background: '#fff1f0',
                          color: '#b42318',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '700'
                        }}
                      >
                        ARCHIVED
                      </span>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '12px'
                      }}
                    >
                      <span style={{ fontSize: '28px' }}>
                        {event.icon || '🎯'}
                      </span>

                      <h3 style={{ margin: 0 }}>
                        {event.name}
                      </h3>
                    </div>

                    <p style={{ color: '#64748b', lineHeight: 1.6 }}>
                      {event.description || 'No description provided.'}
                    </p>

                    <div style={{ fontSize: '14px', lineHeight: 1.9 }}>
                      <div>
                        <strong>Fee:</strong> ৳{Number(event.fee || 0).toFixed(2)}
                      </div>

                      <div>
                        <strong>Participation:</strong> {event.participation_type}
                      </div>

                      <div>
                        <strong>Schedule:</strong> {event.schedule || 'Not set'}
                      </div>

                      <div>
                        <strong>Prize:</strong> {event.prize || 'Not set'}
                      </div>

                      <div>
                        <strong>Rules:</strong> {Array.isArray(event.rules) ? event.rules.length : 0}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        marginTop: '18px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openEditEventForm(event)}
                        style={primaryButtonStyle}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleArchiveEvent(
                            event.id,
                            event.is_archived
                          )
                        }
                        style={{
                          ...primaryButtonStyle,
                          background: event.is_archived
                            ? '#176b36'
                            : '#b7791f'
                        }}
                      >
                        {event.is_archived ? 'Restore' : 'Archive'}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteEvent(event.id)}
                        style={{
                          ...primaryButtonStyle,
                          background: '#b42318'
                        }}
                      >
                        Delete
                      </button>
                    </div>

                  </article>

                ))}

              </div>

            )}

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

            <div className="admin-results-count">
              Showing {filteredRegistrations.length} of {registrations.length} registrations
            </div>

            {filteredRegistrations.length === 0 ? (

              <div className="admin-empty">
                <h3>No registrations found</h3>
                <p>
                  Try another search term or change the status filter.
                </p>
              </div>

            ) : (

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
                              <span className="admin-no-action">
                                Reviewed
                              </span>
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

const eventInputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '11px 12px',
  marginTop: '7px',
  border: '1px solid #cbd5e1',
  borderRadius: '7px',
  fontSize: '14px'
}

const eventTextareaStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  marginTop: '7px',
  border: '1px solid #cbd5e1',
  borderRadius: '7px',
  fontSize: '14px',
  resize: 'vertical'
}

const primaryButtonStyle = {
  padding: '9px 15px',
  background: '#263750',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: '600'
}

const secondaryButtonStyle = {
  padding: '9px 15px',
  background: '#e2e8f0',
  color: '#263750',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: '600'
}

export default AdminDashboard
