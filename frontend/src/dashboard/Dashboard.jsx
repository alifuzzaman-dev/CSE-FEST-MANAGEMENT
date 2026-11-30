
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()

  const API_URL = import.meta.env.VITE_API_URL

  const [student, setStudent] = useState(null)
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      const token = sessionStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`
        }

        const studentResponse = await fetch(
          `${API_URL}/api/auth/me`,
          { headers }
        )

        const studentData = await studentResponse.json()

        if (!studentResponse.ok) {
          throw new Error(
            studentData.message || 'Could not load student profile.'
          )
        }

        const registrationResponse = await fetch(
          `${API_URL}/api/registrations/my`,
          { headers }
        )

        const registrationData = await registrationResponse.json()

        if (!registrationResponse.ok) {
          throw new Error(
            registrationData.message || 'Could not load registrations.'
          )
        }

        setStudent(studentData.student)
        setRegistrations(registrationData)

      } catch (error) {
        setMessage(error.message)

        if (
          error.message.toLowerCase().includes('token') ||
          error.message.toLowerCase().includes('authentication')
        ) {
          sessionStorage.removeItem('token')
          sessionStorage.removeItem('student')
          navigate('/login')
        }
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [navigate])

  // STUDENT LOGOUT
  function handleLogout() {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('student')
    navigate('/login')
  }

  // LOADING STATE
  if (loading) {
    return (
      <div className="dashboard-page">
        <main className="dashboard-main">
          <h2>Loading your dashboard...</h2>
        </main>
      </div>
    )
  }

  // ERROR STATE
  if (message || !student) {
    return (
      <div className="dashboard-page">
        <main className="dashboard-main">
          <h2>Unable to load dashboard</h2>
          <p>{message || 'Student information not found.'}</p>

          <button onClick={handleLogout} className="logout-btn">
            Login Again
          </button>
        </main>
      </div>
    )
  }

  // REGISTRATION STATISTICS
  const pendingCount = registrations.filter(
    item => item.status === 'Pending'
  ).length

  const approvedCount = registrations.filter(
    item => item.status === 'Approved'
  ).length

  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          CSE FEST <span>2026</span>
        </Link>

        <nav className="dashboard-nav">
          <a href="#overview">📊 Overview</a>
          <a href="#profile">👤 My Profile</a>
          <a href="#registrations">📝 My Registrations</a>

          <Link to="/#events">
            🎯 Explore Events
          </Link>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout ↗
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <p>STUDENT PORTAL / DASHBOARD</p>
            <h1>Welcome, {student.name}! 👋</h1>
          </div>

          <div className="student-avatar">
            {student.name.charAt(0).toUpperCase()}
          </div>
        </header>

        {/* DASHBOARD STATISTICS */}
        <section className="dashboard-stats" id="overview">

          <div className="dashboard-stat-card">
            <span>📝</span>
            <p>Total Registrations</p>
            <h2>{registrations.length}</h2>
          </div>

          <div className="dashboard-stat-card">
            <span>⏳</span>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>

          <div className="dashboard-stat-card">
            <span>🏆</span>
            <p>Approved</p>
            <h2>{approvedCount}</h2>
          </div>

        </section>

        {/* STUDENT PROFILE */}
        <section className="profile-section" id="profile">
          <h2>My Profile</h2>

          <div className="profile-details">

            <div>
              <span>Full Name</span>
              <strong>{student.name}</strong>
            </div>

            <div>
              <span>Student ID</span>
              <strong>{student.student_id}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{student.email}</strong>
            </div>

            <div>
              <span>Department</span>
              <strong>{student.department || 'Not provided'}</strong>
            </div>

            <div>
              <span>Phone Number</span>
              <strong>{student.phone || 'Not provided'}</strong>
            </div>

          </div>
        </section>

        {/* STUDENT REGISTRATIONS */}
        <section className="registrations-section" id="registrations">

          <div className="section-title">
            <h2>My Registrations</h2>

            <Link to="/#events">
              Explore More Events →
            </Link>
          </div>

          {registrations.length === 0 ? (
            <p>You haven't registered for any events yet.</p>
          ) : (
            registrations.map((event) => (
              <div className="registration-card" key={event.id}>

                <div className="registration-icon">
                  {event.icon || '🎯'}
                </div>

                <div className="registration-info">
                  <h3>{event.event_name}</h3>
                  <p>Registration #{event.id}</p>
                  <p>Participation: {event.participation_type}</p>
                </div>

                <span className="registration-status">
                  {event.status}
                </span>

              </div>
            ))
          )}

        </section>

      </main>
    </div>
  )
}

export default Dashboard
