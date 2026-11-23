
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()

  const student = {
    name: 'Student Name',
    studentId: 'Your Student ID',
    email: 'student@example.com',
    department: 'Computer Science and Engineering'
  }

  const registrations = [
    {
      id: 1,
      name: 'Programming Contest',
      icon: '💻',
      status: 'Pending'
    },
    {
      id: 2,
      name: 'Hackathon',
      icon: '🚀',
      status: 'Pending'
    }
  ]

  function handleLogout() {
    navigate('/login')
  }

  return (
    <div className="dashboard-page">

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          CSE FEST <span>2026</span>
        </Link>

        <nav className="dashboard-nav">
          <a href="#overview">📊 Overview</a>
          <a href="#profile">👤 My Profile</a>
          <a href="#registrations">📝 My Registrations</a>
          <Link to="/#events">🎯 Explore Events</Link>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout ↗
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p>STUDENT PORTAL / DASHBOARD</p>
            <h1>Welcome, {student.name}! 👋</h1>
          </div>

          <div className="student-avatar">
            {student.name.charAt(0)}
          </div>
        </header>

        <section className="dashboard-stats" id="overview">

          <div className="dashboard-stat-card">
            <span>📝</span>
            <p>Total Registrations</p>
            <h2>{registrations.length}</h2>
          </div>

          <div className="dashboard-stat-card">
            <span>⏳</span>
            <p>Pending</p>
            <h2>
              {registrations.filter(
                (item) => item.status === 'Pending'
              ).length}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <span>🏆</span>
            <p>Completed</p>
            <h2>0</h2>
          </div>

        </section>

        <section className="profile-section" id="profile">
          <h2>My Profile</h2>

          <div className="profile-details">
            <div>
              <span>Full Name</span>
              <strong>{student.name}</strong>
            </div>

            <div>
              <span>Student ID</span>
              <strong>{student.studentId}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{student.email}</strong>
            </div>

            <div>
              <span>Department</span>
              <strong>{student.department}</strong>
            </div>
          </div>
        </section>

        <section className="registrations-section" id="registrations">

          <div className="section-title">
            <h2>My Registrations</h2>
            <Link to="/#events">Explore More Events →</Link>
          </div>

          {registrations.map((event) => (
            <div className="registration-card" key={event.id}>

              <div className="registration-icon">
                {event.icon}
              </div>

              <div className="registration-info">
                <h3>{event.name}</h3>
                <p>Registration #{event.id}</p>
              </div>

              <span className="registration-status">
                {event.status}
              </span>

            </div>
          ))}

        </section>

      </main>
    </div>
  )
}

export default Dashboard
