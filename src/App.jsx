import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SmoothScroll from './components/SmoothScroll'
import PublicAnnouncements from './components/PublicAnnouncements'
import { DomReadyProvider, RouteTransition, UiThemeWatcher, installEnvClasses } from './motion'

import Hero from './pages/Hero'
import Minds from './pages/Minds'
import MindDetail from './pages/MindDetail'
import Events from './pages/Events'
import BuildInPublic from './pages/BuildInPublic'
import BuildInPublicProject from './pages/BuildInPublicProject'
import NotFound from './pages/NotFound'
import AdminPortal from './pages/AdminPortal'

installEnvClasses()

function SiteRoutes({ location }) {
  return (
    <Routes location={location}>
      <Route path="/" element={<Hero />} />
      <Route path="/minds" element={<Minds />} />
      <Route path="/minds/:slug" element={<MindDetail />} />
      <Route path="/events" element={<Events />} />
      <Route path="/build-in-public" element={<BuildInPublic />} />
      <Route path="/build-in-public/:projectId" element={<BuildInPublicProject />} />
      <Route path="/blitz" element={<Navigate to="/build-in-public" replace />} />
      <Route path="/blitz/:slug" element={<Navigate to="/build-in-public" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function PublicSite() {
  // The shell follows the displayed page (not the pending one), so the nav
  // and footer swap together with the page at the midpoint of the fade.
  return (
    <SmoothScroll>
      <DomReadyProvider>
        <UiThemeWatcher />
        <RouteTransition
          outside={(displayed) => (
            <>
              {!displayed.pathname.startsWith('/minds/') && <Navbar />}
              <PublicAnnouncements />
            </>
          )}
        >
          {(displayed) => (
            <>
              <SiteRoutes location={displayed} />
              {!displayed.pathname.startsWith('/minds/') && <Footer />}
            </>
          )}
        </RouteTransition>
      </DomReadyProvider>
    </SmoothScroll>
  )
}

function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/kazi_binary_admins')

  useEffect(() => {
    document.documentElement.classList.toggle('is-admin', isAdmin)
    // The admin portal keeps its own typeface (Inter); load it only there.
    if (isAdmin && !document.getElementById('admin-font')) {
      const link = document.createElement('link')
      link.id = 'admin-font'
      link.rel = 'stylesheet'
      link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300..800&display=swap'
      document.head.appendChild(link)
    }
  }, [isAdmin])

  if (isAdmin) {
    return (
      <SmoothScroll disabled>
        <Routes>
          <Route path="/kazi_binary_admins/*" element={<AdminPortal />} />
        </Routes>
      </SmoothScroll>
    )
  }
  return <PublicSite />
}

export default App
