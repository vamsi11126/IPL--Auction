import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Gavel } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { user } = useAuth();
  const isAdmin =
    user &&
    user.email &&
    user.email.trim().toLowerCase() === import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase();

  return (
    <footer className="mt-20 w-full border-t border-white/[0.08] bg-[#060B19]/60 backdrop-blur-xl relative z-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] backdrop-blur-md">
            <Gavel size={13} />
          </div>
          <p className="text-xs text-slate-400">
            © {currentYear} CrickAuction • Built by{' '}
            <a
              href="https://github.com/vamsi11126"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-200 hover:text-[#F5C451] transition-colors underline underline-offset-4"
            >
              Vamsi
            </a>
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
          <Link to="/about" className="hover:text-white transition-colors">
            About
          </Link>
          <Link to="/guide" className="hover:text-white transition-colors">
            Game Guide
          </Link>
          <Link to="/settings" className="hover:text-white transition-colors">
            Settings
          </Link>
          <Link to="/settings?tab=feedback" className="hover:text-white transition-colors">
            Feedback
          </Link>
          <Link to="/privacy" className="hover:text-white transition-colors">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-white transition-colors">
            Terms
          </Link>
          {isAdmin && (
            <Link to="/admin" className="text-[#D4AF37] hover:text-[#F5C451] transition-colors">
              Admin
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
