import { useState } from 'react'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Incidents from './pages/Incidents'
import IncidentDetails from './pages/IncidentDetails'
import Reports from './pages/Reports'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const renderPage = () => {
    switch (activePage) {
      case 'Projects':
        return <Projects />

      case 'Incidents':
        return (
          <Incidents
            onSelectIncident={() => setActivePage('IncidentDetails')}
          />
        )

      case 'IncidentDetails':
        return (
          <IncidentDetails
            onBack={() => setActivePage('Incidents')}
          />
        )

      case 'Reports':
        return <Reports />

      default:
        return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-[#0b1120] flex">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="flex-1 min-w-0">
        <Header />

        <main className="p-6 md:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default App