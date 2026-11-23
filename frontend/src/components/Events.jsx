
import './Events.css'
import { Link } from 'react-router-dom'
import events from '../data/events'

function Events() {
  return (
    <section className="events-section" id="events">

      <div className="events-heading">
        <p>DISCOVER YOUR POTENTIAL</p>
        <h2>Explore Our Events</h2>
        <span>
          Choose your competition and show the world your talent.
        </span>
      </div>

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
