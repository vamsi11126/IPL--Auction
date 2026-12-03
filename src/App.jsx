import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { AuthProvider } from './contexts/AuthContext'
import { AuctionProvider } from './contexts/AuctionContext'
import { QuotaProvider } from './contexts/QuotaContext'
import { ConnectionAlertProvider } from './contexts/ConnectionAlertContext'
import { UserSettingsProvider } from './contexts/UserSettingsContext'
import { GuidedTourProvider } from './contexts/GuidedTourContext'
import ScrollToTop from './components/ScrollToTop'
import LandingPage from './pages/LandingPage'
import './index.css'

// ── Lazy-loaded routes (split out of the initial bundle) ──────────────────────
const RoomHub         = lazy(() => import('./pages/RoomHub'))
const AuctionRoom     = lazy(() => import('./pages/AuctionRoom'))
const AuctionSummary  = lazy(() => import('./pages/AuctionSummary'))
const Lobby           = lazy(() => import('./pages/Lobby'))
const GameGuide       = lazy(() => import('./pages/GameGuide'))
const AboutUs         = lazy(() => import('./pages/AboutUs'))
const PrivacyPolicy   = lazy(() => import('./pages/PrivacyPolicy'))
const TermsConditions = lazy(() => import('./pages/TermsConditions'))
const Settings        = lazy(() => import('./pages/Settings'))
const AdminPanel      = lazy(() => import('./pages/AdminPanel'))
const NotFound        = lazy(() => import('./pages/NotFound'))

// ── Lazy-loaded heavy modals (defer until after first paint) ──────────────────
const QuotaExceededModal   = lazy(() => import('./components/QuotaExceededModal'))
const ConnectionAlertModal = lazy(() => import('./components/ConnectionAlertModal'))
const CookieConsent        = lazy(() => import('./components/CookieConsent'))
const GuidedTourOverlay    = lazy(() => import('./components/GuidedTourOverlay'))

// ── Minimal inline fallback — no extra bundle cost ───────────────────────────
const PageFallback = () => (
  <div className="min-h-screen bg-[#060B19] flex items-center justify-center">
    <div className="w-7 h-7 border-2 border-[#D4AF37]/25 border-t-[#D4AF37] rounded-full animate-spin" />
  </div>
)

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Analytics />
      <QuotaProvider>
        <ConnectionAlertProvider>
          <UserSettingsProvider>
            <AuthProvider>
              <GuidedTourProvider>
                <AuctionProvider>
                  <div className="min-h-screen bg-transparent text-[#F8FAFC] selection:bg-[#D4AF37]/30 selection:text-white">
                    {/* Modals are not needed on first paint — lazy load them */}
                    <Suspense fallback={null}>
                      <ConnectionAlertModal />
                      <QuotaExceededModal />
                      <CookieConsent />
                      <GuidedTourOverlay />
                    </Suspense>

                    <Routes>
                      {/* LandingPage is eagerly loaded — it IS the first paint */}
                      <Route path="/" element={<LandingPage />} />

                      {/* Room Hub for creating and joining rooms */}
                      <Route path="/rooms" element={
                        <Suspense fallback={<PageFallback />}><RoomHub /></Suspense>
                      } />
                      <Route path="/create" element={
                        <Suspense fallback={<PageFallback />}><RoomHub initialTab="new" /></Suspense>
                      } />
                      <Route path="/join" element={
                        <Suspense fallback={<PageFallback />}><RoomHub initialTab="join" /></Suspense>
                      } />

                      {/* Settings & Feedback */}
                      <Route path="/settings" element={
                        <Suspense fallback={<PageFallback />}><Settings /></Suspense>
                      } />
                      <Route path="/settings/:tab" element={
                        <Suspense fallback={<PageFallback />}><Settings /></Suspense>
                      } />

                      {/* All other routes are code-split into separate chunks */}
                      <Route path="/admin" element={
                        <Suspense fallback={<PageFallback />}><AdminPanel /></Suspense>
                      } />
                      <Route path="/admin/:tab" element={
                        <Suspense fallback={<PageFallback />}><AdminPanel /></Suspense>
                      } />
                      <Route path="/guide" element={
                        <Suspense fallback={<PageFallback />}><GameGuide /></Suspense>
                      } />
                      <Route path="/about" element={
                        <Suspense fallback={<PageFallback />}><AboutUs /></Suspense>
                      } />
                      <Route path="/privacy" element={
                        <Suspense fallback={<PageFallback />}><PrivacyPolicy /></Suspense>
                      } />
                      <Route path="/terms" element={
                        <Suspense fallback={<PageFallback />}><TermsConditions /></Suspense>
                      } />
                      <Route path="/lobby/:id" element={
                        <Suspense fallback={<PageFallback />}><Lobby /></Suspense>
                      } />
                      <Route path="/auction/:id" element={
                        <Suspense fallback={<PageFallback />}><AuctionRoom /></Suspense>
                      } />
                      <Route path="/summary/:id" element={
                        <Suspense fallback={<PageFallback />}><AuctionSummary /></Suspense>
                      } />
                      <Route path="*" element={
                        <Suspense fallback={<PageFallback />}><NotFound /></Suspense>
                      } />
                    </Routes>
                  </div>
                </AuctionProvider>
              </GuidedTourProvider>
            </AuthProvider>
          </UserSettingsProvider>
        </ConnectionAlertProvider>
      </QuotaProvider>
    </Router>
  )
}

export default App
