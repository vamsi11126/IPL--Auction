import React from 'react'
import { Link } from 'react-router-dom'
import { Home, HelpCircle, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import useDocumentTitle from '../hooks/useDocumentTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function NotFound() {
  useDocumentTitle(
    'Page Not Found (404) | CrickAuction',
    'The page you are looking for does not exist or has been moved.',
    true
  )

  return (
    <div className="min-h-screen bg-[#060B19] text-[#F8FAFC] font-sans flex flex-col justify-between">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-md w-full bg-[#0B1224] border border-white/[0.08] rounded-2xl p-8 text-center shadow-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 font-semibold text-[11px] uppercase tracking-wider mb-6">
            <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" /> Out of Bounds
          </div>

          <h1 className="font-display text-7xl font-extrabold ipl-text-gradient mb-2 tracking-tight">
            404
          </h1>

          <h2 className="text-lg font-bold text-white mb-2">
            Route Not Found
          </h2>

          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-8">
            This call was overturned by the Third Umpire. The URL or lobby code you entered does not exist or has expired.
          </p>

          <div className="flex flex-col gap-2.5">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider transition-all"
            >
              <Home className="w-4 h-4" /> Return Home
            </Link>

            <Link
              to="/guide"
              className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-[#101A33] border border-white/10 text-slate-300 font-semibold text-xs uppercase tracking-wider hover:text-white hover:border-white/20 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-[#D4AF37]" /> Read Game Guide
            </Link>
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}
