import { useState } from 'react'
import type React from 'react'
import { api } from '../app/api'

export const LoginPage: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!password) {
      setError('Enter the site password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await api.login(password)
      onSuccess()
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Could not sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={submit}>
        <div className="brand">
          <span className="brand-mark">S</span>
          <div>
            <strong>Sudio</strong>
            <span>Internal access</span>
          </div>
        </div>
        <div className="login-copy">
          <h1>Enter password</h1>
          <p>This workspace is protected. Use the site password or the master password.</p>
        </div>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
            autoComplete="current-password"
          />
        </label>
        {error ? <p className="inline-error">{error}</p> : null}
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Checking...' : 'Unlock'}
        </button>
      </form>
    </div>
  )
}
