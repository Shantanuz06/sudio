import { useEffect, useState } from 'react'
import { api } from './app/api'
import { useHashRoute } from './app/useHashRoute'
import { DashboardPage } from './pages/DashboardPage'
import { EditorPage } from './pages/EditorPage'
import { LoginPage } from './pages/LoginPage'
import { PublisherPage } from './pages/PublisherPage'
import type { AuthStatus } from '../shared/auth'

function App() {
  const route = useHashRoute()
  const [auth, setAuth] = useState<AuthStatus | null>(null)

  const refreshAuth = () => {
    api
      .getAuthStatus()
      .then(setAuth)
      .catch(() => setAuth({ authenticated: false, hasSitePassword: false, hasMasterPassword: false }))
  }

  useEffect(() => {
    refreshAuth()
    const onUnauthorized = () => setAuth((current) => (current ? { ...current, authenticated: false } : current))
    window.addEventListener('sudio:unauthorized', onUnauthorized)
    return () => window.removeEventListener('sudio:unauthorized', onUnauthorized)
  }, [])

  if (!auth) {
    return <div className="app-loading">Loading...</div>
  }

  if (!auth.authenticated) {
    return <LoginPage onSuccess={refreshAuth} />
  }

  if (route.name === 'editor') {
    return <EditorPage key={route.projectId} projectId={route.projectId} />
  }

  if (route.name === 'publish') {
    return <PublisherPage key={route.projectId} projectId={route.projectId} />
  }

  return <DashboardPage />
}

export default App
