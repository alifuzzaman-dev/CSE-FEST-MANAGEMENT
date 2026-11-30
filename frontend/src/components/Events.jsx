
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
        // Get API URL from Vercel environment variable
        const API_URL = import.meta.env.VITE_API_URL

        // Diagnostic: check API URL in browser console
        console.log('VITE API URL:', API_URL)

        if (!API_URL) {
          throw new Error('VITE_API_URL is not configured')
        }

const response = await fetch(
  'https://cse-fest-management.onrender.com/api/events'
)
        if (!response.ok) {
          throw new Error(`Failed to load events: ${response.status}`)
        }

        const data = await response.json()
        setEvents(data)

      } catch (err) {
        console.error('Events error:', err)
        setError('Could not load events. Please try again later.')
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
