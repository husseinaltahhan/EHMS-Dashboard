//import './App.css'
import { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard'
import NavTabs from './components/NavTabs'
import NursesPage from './components/NursesPage'
import PatientDetail from './components/PatientDetail'

// Pages live in the URL hash: #/ is the dashboard, #/nurses the nurses tab, #/patient/band3 that patient's page.
// The browser's back button and refreshing the page both work without a router library.
function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

function App() {
  const hash = useHash()

  const patient = hash.match(/^#\/patient\/(.+)$/)
  if (patient) {
    return <PatientDetail key={patient[1]} bandId={decodeURIComponent(patient[1])} />
  }

  // Tabbed pages share the tab bar; anything unrecognised falls back to the dashboard.
  const tab = hash === '#/nurses' ? '#/nurses' : '#/'
  return (
    <div className="min-h-screen bg-dashboard-background">
      <NavTabs current={tab} />
      {tab === '#/nurses' ? <NursesPage /> : <Dashboard />}
    </div>
  )
}

export default App
