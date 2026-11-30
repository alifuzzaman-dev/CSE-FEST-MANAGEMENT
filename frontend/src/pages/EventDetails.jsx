
import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './EventDetails.css'

function EventDetails() {
  const { id } = useParams()

  const API_URL = import.meta.env.VITE_API_URL

  const [event, setEvent] = useState(null)
  const [participation, setParticipation] = useState('Individual')
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const token = sessionStorage.getItem('token')

  // FETCH EVENT DETAILS
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/events/${id}`
        )

        if (!response.ok) {
          throw new Error('Event not found')
        }

        const data = await response.json()
        setEvent(data)

        const type = data.type || data.participation_type || ''

        if (type === 'Team') {
          setParticipation('Team')
        } else {
          setParticipation('Individual')
        }

      } catch (err) {
        setError('Could not load event details.')
        console.error('Event details error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [id, API_URL])

  // REGISTER STUDENT FOR EVENT
  const handleRegister = async () => {
    setMessage('')

    const currentToken = sessionStorage.getItem('token')

    if (!currentToken) {
      setMessage('Please log in before registering.')
      return
    }

    try {
      setRegistering(true)

      const response = await fetch(
        `${API_URL}/api/registrations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${currentToken}`
          },
          body: JSON.stringify({
            event_id: event.id,
            participation_type: participation
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          (response.status === 409
            ? 'You have already registered for this event.'
            : 'Registration failed. Please try again.')
        )
      }

      setMessage(
        'Registration successful! Your registration is pending approval.'
      )

    } catch (err) {
      setMessage(err.message)
    } finally {
      setRegistering(false)
    }
  }

  // LOADING STATE
  if (loading) {
    return (
      <div className="details-page">
        <h2>Loading event details...</h2>
      </div>
    )
  }

  // ERROR STATE
  if (error || !event) {
    return (
      <div className="details-page">
        <h2>{error || 'Event not found'}</h2>

        {token ? (
          <Link to="/dashboard">Back to Dashboard</Link>
        ) : (
          <Link to="/">Back to Home</Link>
        )}
      </div>
    )
  }

  const participationType =
    event.type || event.participation_type || ''

  const supportsIndividual =
    participationType.includes('Individual')

  const supportsTeam =
    participationType.includes('Team')

  return (
    <div className="details-page">

      {/* NAVBAR */}
      <nav className="details-navbar">

        <Link to="/" className="details-logo">
          CSE FEST <span>2026</span>
        </Link>

        <div className="details-nav-links">

          {token && (
            <Link to="/dashboard" className="back-link">
              ← Back to Dashboard
            </Link>
          )}

          <Link to="/#events" className="back-link">
            Explore Events
          </Link>

        </div>

      </nav>

      {/* MAIN CONTENT */}
      <main className="details-container">

        {/* EVENT BANNER */}
        <div className="details-banner">

          <div className="details-icon">
            {event.icon}
          </div>

          <p className="details-tag">
            CSE FEST 2026
          </p>

          <h1>{event.name}</h1>

          <p>{event.description}</p>

        </div>

        <div className="details-grid">

          {/* EVENT DETAILS */}
          <section className="details-content">

            <h2>About This Event</h2>
            <p>{event.description}</p>

            <h2>Competition Rules</h2>

            <ul>
              {(event.rules || []).map((rule, index) => (
                <li key={index}>{rule}</li>
              ))}
            </ul>

            {/* PARTICIPATION OPTIONS */}
            <h2>Participation</h2>

            <div className="participation-options">

              {supportsIndividual && (
                <button
                  className={
                    participation === 'Individual' ? 'selected' : ''
                  }
                  onClick={() => {
                    setParticipation('Individual')
                    setMessage('')
                  }}
                >
                  Individual
                </button>
              )}

              {supportsTeam && (
                <button
                  className={
                    participation === 'Team' ? 'selected' : ''
                  }
                  onClick={() => {
                    setParticipation('Team')
                    setMessage('')
                  }}
                >
                  Team
                </button>
              )}

            </div>

            <p className="participation-note">
              Selected participation: {participation}
            </p>

            {/* REGISTER BUTTON */}
            <button
              className="details-home-btn"
              onClick={handleRegister}
              disabled={registering}
            >
              {registering ? 'Registering...' : 'Register Now'}
            </button>

            {/* REGISTRATION MESSAGE */}
            {message && (
              <p className="next-step-note">
                {message}

                {message.includes('log in') && (
                  <>
                    {' '}
                    <Link to="/login">Log in here</Link>
                  </>
                )}
              </p>
            )}

          </section>

          {/* EVENT INFORMATION SIDEBAR */}
          <aside className="details-sidebar">

            <h2>Event Information</h2>

            <div className="info-item">
              <span>Registration Fee</span>
              <strong>৳{event.fee}</strong>
            </div>

            <div className="info-item">
              <span>Participation Type</span>
              <strong>{participationType}</strong>
            </div>

            <div className="info-item">
              <span>Schedule</span>
              <strong>{event.schedule}</strong>
            </div>

            <div className="info-item">
              <span>Prize</span>
              <strong>{event.prize}</strong>
            </div>

            <Link
              to={token ? "/dashboard" : "/#events"}
              className="details-home-btn"
            >
              {token ? 'Back to My Dashboard' : 'Explore Other Events'}
            </Link>

          </aside>

        </div>
      </main>
    </div>
  )
}

export default EventDetails
