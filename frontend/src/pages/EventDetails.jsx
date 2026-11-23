
import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import events from '../data/events'
import './EventDetails.css'

function EventDetails() {
  const { id } = useParams()
  const event = events.find(
    (item) => item.id === Number(id)
  )

  const [participation, setParticipation] = useState(
    event?.type === 'Team' ? 'Team' : 'Individual'
  )

  if (!event) {
    return (
      <div className="details-page">
        <h2>Event not found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    )
  }

  const teamOnly = event.type === 'Team'

  return (
    <div className="details-page">

      <nav className="details-navbar">
        <Link to="/" className="details-logo">
          CSE FEST <span>2026</span>
        </Link>

        <Link to="/#events" className="back-link">
          ← Back to Events
        </Link>
      </nav>

      <main className="details-container">

        <div className="details-banner">
          <div className="details-icon">
            {event.icon}
          </div>

          <p className="details-tag">CSE FEST 2026</p>

          <h1>{event.name}</h1>

          <p>{event.description}</p>
        </div>

        <div className="details-grid">

          <section className="details-content">

            <h2>About This Event</h2>
            <p>{event.description}</p>

            <h2>Competition Rules</h2>

            <ul>
              {event.rules.map((rule, index) => (
                <li key={index}>{rule}</li>
              ))}
            </ul>

            <h2>Participation</h2>

            <div className="participation-options">

              {!teamOnly && (
                <button
                  className={
                    participation === 'Individual' ? 'selected' : ''
                  }
                  onClick={() => setParticipation('Individual')}
                >
                  Individual
                </button>
              )}

              <button
                className={
                  participation === 'Team' ? 'selected' : ''
                }
                onClick={() => setParticipation('Team')}
              >
                Team
              </button>

            </div>

            <p className="participation-note">
              Selected participation: {participation}
            </p>

            <p className="next-step-note">
              Registration will be available in the next phase.
            </p>

          </section>

          <aside className="details-sidebar">

            <h2>Event Information</h2>

            <div className="info-item">
              <span>Registration Fee</span>
              <strong>৳{event.fee}</strong>
            </div>

            <div className="info-item">
              <span>Participation Type</span>
              <strong>{event.type}</strong>
            </div>

            <div className="info-item">
              <span>Schedule</span>
              <strong>{event.schedule}</strong>
            </div>

            <div className="info-item">
              <span>Prize</span>
              <strong>{event.prize}</strong>
            </div>

            <Link to="/" className="details-home-btn">
              Explore Other Events
            </Link>

          </aside>

        </div>
      </main>
    </div>
  )
}

export default EventDetails
