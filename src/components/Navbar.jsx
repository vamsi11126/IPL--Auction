import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gavel, ArrowRight } from 'lucide-react';

export default function Navbar({ rightSlot = null }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#060B19]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/20 to-[#1D4ED8]/20 text-[#F5C451] transition-colors group-hover:border-[#D4AF37]/60">
            <Gavel size={16} />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg font-extrabold uppercase tracking-wide text-white block">
              CRICK<span className="text-[#D4AF37]">AUCTION</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400 block mt-0.5">
              IPL 2026 Edition
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {[
            { to: '/', label: 'Home' },
            { to: '/rooms', label: 'Auction Hub' },
            { to: '/guide', label: 'Rulebook' },
            { to: '/about', label: 'About' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isActive(item.to)
                  ? 'bg-white/[0.08] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {rightSlot || (
            <>
              <Link
                to="/guide"
                className="md:hidden px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                Guide
              </Link>
              <Link
                to="/rooms?tab=new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#060B19] transition-all hover:bg-[#F5C451] active:scale-[0.98]"
              >
                <span>Enter Arena</span>
                <ArrowRight size={13} />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
