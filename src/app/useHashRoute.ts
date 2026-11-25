import { useEffect, useState } from 'react'

export type Route =
  | { name: 'dashboard' }
  | { name: 'editor'; projectId: string }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '')
  const match = path.match(/^project\/([^/]+)$/)
  if (match) {
    return { name: 'editor', projectId: decodeURIComponent(match[1]) }
  }
  return { name: 'dashboard' }
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function goTo(path: string): void {
  window.location.hash = path
}
