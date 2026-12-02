import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, X, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent_status')
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1200)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookie_consent_status', 'accepted')
    setIsVisible(false)
  }

  const handleDecline = () => {
    localStorage.setItem('cookie_consent_status', 'declined')
    setIsVisible(false)
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-5 left-4 right-4 sm:right-auto sm:left-5 sm:max-w-sm z-[100] pointer-events-auto"
        >
          <div className="bg-[#0B1224]/95 border border-white/10 backdrop-blur-xl rounded-2xl p-4 shadow-2xl text-white flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#D4AF37]/15 border border-[#D4AF37]/30 rounded-lg text-[#F5C451]">
                  <Cookie className="w-3.5 h-3.5" />
                </div>
                <h4 className="font-bold text-xs text-white">Cookie &amp; Privacy</h4>
              </div>
              <button
                onClick={handleDecline}
                className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close cookie consent banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              We use essential storage to keep auction bids synced in real time.{' '}
              <Link to="/privacy" className="text-slate-200 underline hover:text-[#F5C451] transition-colors">
                Privacy Policy
              </Link>
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={handleDecline}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-xs font-semibold cursor-pointer"
              >
                Decline
              </button>
              <button
                onClick={handleAccept}
                className="px-4 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
