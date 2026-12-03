import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gavel, ArrowRight, Settings } from 'lucide-react';

export default function Navbar({ rightSlot = null }) {
  const location = useLocation();
  const isActive = (path) =>
    path === '/settings'
      ? location.pathname.startsWith('/settings')
      : location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#060B19]/65 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F5C451] backdrop-blur-md transition-colors group-hover:border-[#D4AF37]/60">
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

        <nav className="hidden md:flex items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
          {[
            { to: '/', label: 'Home' },
            { to: '/rooms', label: 'Auction Hub' },
            { to: '/guide', label: 'Rulebook' },
            { to: '/about', label: 'About' },
            { to: '/settings', label: 'Settings' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isActive(item.to)
                  ? 'bg-white/[0.10] text-white shadow-sm'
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
          <Link
            to="/settings"
            aria-label="Settings & Feedback"
            title="Settings & Feedback"
            className={`p-2 rounded-xl border transition-colors ${
              isActive('/settings')
                ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F5C451]'
                : 'border-white/10 bg-[#0B1224] text-slate-300 hover:text-white hover:border-white/25'
            } ${rightSlot ? '' : 'md:hidden'}`}
          >
            <Settings size={15} />
          </Link>
        </div>
      </div>
    </header>
  );
}
