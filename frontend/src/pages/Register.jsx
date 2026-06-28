import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const DEPARTMENTS = [
  'Computer Science', 'Electrical Engineering', 'Mechanical Engineering',
  'Data Science', 'Civil Engineering', 'Chemical Engineering',
  'Information Technology', 'Electronics & Communication', 'Biotechnology', 'Other',
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    department: '', year: '', bio: '',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim())               e.name    = 'Name is required'
    if (!form.email)                     e.email   = 'Email is required'
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email  = 'Invalid email'
    if (!form.password)                  e.password = 'Password is required'
    if (form.password.length < 6)        e.password = 'Min 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (evt) => {
    evt.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        department: form.department || undefined,
        year: form.year ? Number(form.year) : undefined,
        bio: form.bio || undefined,
      })
      toast.success('Account created! Welcome 🎓')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="auth-layout">
      {/* Left panel */}
      <div className="auth-panel-left">
        <div className="auth-brand">
          <div className="logo-mark">Σ</div>
          <h1>Join the Exchange</h1>
          <p>Connect with hundreds of students across departments. Share your expertise, pick up new skills.</p>

          <div className="auth-features">
            {[
              ['🔍', 'Smart matching finds students with complementary skills'],
              ['📅', 'Schedule sessions and track your learning progress'],
              ['🏆', 'Build your academic skill profile'],
            ].map(([icon, text]) => (
              <div className="auth-feature" key={text}>
                <span className="icon">{icon}</span>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-panel-right" style={{ overflowY: 'auto', paddingTop: 48, paddingBottom: 48 }}>
        <div className="auth-form-container animate-fade-up">
          <h2>Create account</h2>
          <p className="auth-subtitle">Start your skill exchange journey</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input className="form-input" type="text" value={form.name}
                onChange={set('name')} placeholder="Alice Johnson" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input className="form-input" type="email" value={form.email}
                onChange={set('email')} placeholder="you@campus.edu" />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-select" value={form.department} onChange={set('department')}>
                  <option value="">Select…</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-select" value={form.year} onChange={set('year')}>
                  <option value="">Select…</option>
                  {[1,2,3,4,5,6].map((y) => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bio <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
              <textarea className="form-textarea" value={form.bio}
                onChange={set('bio')} placeholder="Tell others what you're passionate about…"
                rows={2} />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={form.password}
                onChange={set('password')} placeholder="Min 6 characters" />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <input className="form-input" type="password" value={form.confirmPassword}
                onChange={set('confirmPassword')} placeholder="Repeat password" />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="auth-footer-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}