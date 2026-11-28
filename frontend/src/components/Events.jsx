
import { useEffect, useState } from 'react'
import './Events.css'
import { Link } from 'react-router-dom'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/events')
        
        if (!response.ok) {
          throw new Error('Failed to load events')
        }

        const data = await response.json()
        setEvents(data)
      } catch (err) {
        setError('Could not load events. Please try again later.')
        console.error('Events error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  return (
    <section className="events-section" id="events">

      <div className="events-heading">
        <p>DISCOVER YOUR POTENTIAL</p>
        <h2>Explore Our Events</h2>
        <span>
          Choose your competition and show the world your talent.
        </span>
      </div>

      {loading && <p>Loading events...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && events.length === 0 && (
        <p>No events are available right now.</p>
      )}

      <div className="events-grid">
        {events.map((event) => (
          <div className="event-card" key={event.id}>

            <div className="event-icon">
              {event.icon}
            </div>

            <h3>{event.name}</h3>

            <p>{event.description}</p>

            <div className="event-bottom">
              <span>Fee: ৳{event.fee}</span>

              <Link
                to={`/events/${event.id}`}
                className="details-link"
              >
                View Details →
              </Link>
            </div>

          </div>
        ))}
      </div>

    </section>
  )
}

export default Events
