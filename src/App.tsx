import { useHashRoute } from './app/useHashRoute'
import { DashboardPage } from './pages/DashboardPage'
import { EditorPage } from './pages/EditorPage'
import { PublisherPage } from './pages/PublisherPage'

function App() {
  const route = useHashRoute()

  if (route.name === 'editor') {
    return <EditorPage key={route.projectId} projectId={route.projectId} />
  }

  if (route.name === 'publish') {
    return <PublisherPage key={route.projectId} projectId={route.projectId} />
  }

  return <DashboardPage />
}

export default App
