import { useEffect, useState } from 'react'
import './App.css'

const demoEmail = 'demo@gmail.com'
const demoPassword = 'demo12345'
const getAppPath = () => window.location.hash.slice(1) || '/'

function App() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('southstar-user') || 'null') } catch { return null }
  })
  const [path, setPath] = useState(getAppPath)

  useEffect(() => {
    const updatePath = () => setPath(getAppPath())
    window.addEventListener('popstate', updatePath)
    window.addEventListener('hashchange', updatePath)
    return () => {
      window.removeEventListener('popstate', updatePath)
      window.removeEventListener('hashchange', updatePath)
    }
  }, [])

  function updateForm(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.email.trim()) nextErrors.email = 'Please enter your email.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Please enter a valid email.'
    if (!form.password) nextErrors.password = 'Please enter your password.'
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setMessage('')
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const text = await response.text()
      let result
      try { result = JSON.parse(text) } catch {
        throw new Error('Could not read the server response. Please make sure the backend is running.')
      }
      if (!response.ok) throw new Error(result.message || 'Unable to sign in.')
      sessionStorage.setItem('southstar-user', JSON.stringify(result.user))
      setUser(result.user)
      window.history.pushState({}, '', '/#/dashboard')
      setPath('/dashboard')
    } catch (error) {
      setMessage(error.message || 'Could not connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function signOut() {
    sessionStorage.removeItem('southstar-user')
    setUser(null)
    window.history.pushState({}, '', '/#/')
    setPath('/')
  }

  if (user && path === '/dashboard') {
    return (
      <main className="page">
        <header className="topbar"><a className="brand" href="/" onClick={(event) => event.preventDefault()}>southstar<span className="brand-dot">.</span></a><button className="text-button" onClick={signOut}>Sign out</button></header>
        <section className="dashboard-card">
          <div className="small-label">YOUR DASHBOARD</div>
          <h1>Welcome, {user.name.split(' ')[0]}!</h1>
          <p>You’re signed in as <strong>{user.email}</strong>.</p>
          <p className="dashboard-note">This is your space to get started. Have a great day!</p>
        </section>
      </main>
    )
  }

  return (
    <main className="page login-page">
      <a className="brand" href="/" onClick={(event) => event.preventDefault()}>southstar<span className="brand-dot">.</span></a>
      <section className="login-card">
        <div className="small-label">WELCOME BACK</div>
        <h1>Sign in to your account</h1>
        <p className="intro">Enter your details below to continue.</p>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={updateForm} />
          {errors.email && <p className="error-text">{errors.email}</p>}

          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={updateForm} />
          {errors.password && <p className="error-text">{errors.password}</p>}

          {message && <p className="message" role="alert">{message}</p>}
          <button className="submit-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <div className="demo-box">
          <strong>Demo login</strong>
          <span>{demoEmail}</span>
          <span>{demoPassword}</span>
          <button type="button" className="text-button" onClick={() => { setForm({ email: demoEmail, password: demoPassword }); setErrors({}); setMessage('') }}>Fill in demo details</button>
        </div>
      </section>
      <footer className="footer">Made with care · Southstar</footer>
    </main>
  )
}

export default App
