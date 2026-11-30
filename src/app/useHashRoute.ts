import { useEffect, useState } from 'react'

export type Route =
  | { name: 'dashboard' }
  | { name: 'editor'; projectId: string }
  | { name: 'publish'; projectId: string }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '')
  const publishMatch = path.match(/^publish\/([^/]+)$/)
  if (publishMatch) {
    return { name: 'publish', projectId: decodeURIComponent(publishMatch[1]) }
  }
  const projectMatch = path.match(/^project\/([^/]+)$/)
  if (projectMatch) {
    return { name: 'editor', projectId: decodeURIComponent(projectMatch[1]) }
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
