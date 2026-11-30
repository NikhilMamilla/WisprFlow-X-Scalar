import { useEffect, useState } from 'react'
import DiagnosticPage from './DiagnosticPage'
import Flow from './Flow'
import Landing from './landing/Landing'
import AboutPage from './screens/AboutPage'
import ExplorePage from './screens/ExplorePage'

function usePath(): string {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const onChange = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])
  return path
}

// Landing is the citizen's entry point. The existing voice journey keeps its
// own screens and stays the only place that collects a profile.
function App() {
  const path = usePath()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])
  if (path === '/diagnostic') return <DiagnosticPage />
  if (path.startsWith('/about')) return <AboutPage />
  if (path.startsWith('/explore')) return <ExplorePage />
  if (path.startsWith('/start')) return <Flow />
  return <Landing />
}

export default App
