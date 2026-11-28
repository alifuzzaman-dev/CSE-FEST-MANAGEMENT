
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './AdminLogin.css'

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Admin login failed.')
      }

      sessionStorage.setItem('adminToken', data.token)
      sessionStorage.setItem('admin', JSON.stringify(data.admin))

      navigate('/admin/dashboard')

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">

      <div className="admin-login-container">

        <div className="admin-brand">
          <div className="admin-brand-icon">CF</div>
          <p>CSE FEST <span>2026</span></p>
          <small>ADMINISTRATION PORTAL</small>
        </div>

        <div className="admin-login-card">

          <div className="admin-card-heading">
            <span className="admin-security-icon">◆</span>
            <p>ADMINISTRATOR ACCESS</p>
            <h1>Welcome Back</h1>
            <span>Sign in to manage the CSE FEST platform.</span>
          </div>

          <form onSubmit={handleLogin}>

            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="admin-login-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'ACCESS DASHBOARD'}
              <span>→</span>
            </button>

          </form>

          <div className="admin-login-footer">
            <span>AUTHORIZED PERSONNEL ONLY</span>
            <p>Protected Administration System</p>
          </div>

        </div>

        <Link to="/login" className="admin-back-link">
          ← Return to Student Login
        </Link>

      </div>

    </div>
  )
}

export default AdminLogin
