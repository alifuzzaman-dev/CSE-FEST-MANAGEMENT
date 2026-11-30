
import Dashboard from './dashboard/Dashboard'
import Login from './auth/Login'
import AdminDashboard from './dashboard/AdminDashboard'
import Signup from './auth/Signup'
import AdminLogin from './auth/AdminLogin'

import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import './App.css'

import Events from './components/Events'
import EventDetails from './pages/EventDetails'

function Home() {
  return (
    <div className="app">

      <nav className="navbar">
        <h2>CSE FEST <span>2026</span></h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#events">Events</a>
          <a href="#contact">Contact</a>
        </div>

        <Link to="/login" className="login-btn">
          Student Login
        </Link>
      </nav>

      <section className="hero" id="home">

        <p className="tagline">
          WELCOME TO THE BIGGEST TECH FEST
        </p>

        <h1>
          CREATE. INNOVATE.
          <span> COMPETE.</span>
        </h1>

        <p className="description">
          Experience technology, creativity and innovation.
          Join us for an unforgettable CSE Fest experience.
        </p>

        <button
          className="register-btn"
          onClick={() =>
            document.getElementById('events')?.scrollIntoView({
              behavior: 'smooth'
            })
          }
        >
          Explore Events →
        </button>

        <div className="stats">
          <div>
            <h2>20+</h2>
            <p>Events</p>
          </div>

          <div>
            <h2>500+</h2>
            <p>Participants</p>
          </div>

          <div>
            <h2>10+</h2>
            <p>Competitions</p>
          </div>
        </div>

      </section>

      <Events />

      <footer className="site-footer">
        <p>© 2026 CSE FEST. All rights reserved.</p>

        <Link to="/admin/login" className="footer-admin-link">
          Organizer / Admin
        </Link>
      </footer>

    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* STUDENT AND HOME ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* ADMIN ROUTES */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
