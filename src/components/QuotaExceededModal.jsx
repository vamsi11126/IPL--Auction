import React, { useEffect } from 'react';
import { useQuota } from '../contexts/QuotaContext';

export default function QuotaExceededModal() {
  const { isQuotaExceeded, resetQuotaError } = useQuota();

  useEffect(() => {
    if (isQuotaExceeded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isQuotaExceeded]);

  if (!isQuotaExceeded) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-[#060B19]/90 backdrop-blur-xl font-sans">
      <div className="relative max-w-md w-full bg-[#0B1224] border border-white/10 rounded-2xl p-6 sm:p-8 text-center shadow-2xl">
        <div className="inline-flex items-center gap-2 border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F5C451] px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-4">
          IPL Auction Notice
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white mb-2">
          Daily Server Quota Reached
        </h2>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
          Our daily free database capacity has been reached. Live cloud updates are temporarily paused to prevent downtime.
        </p>

        <div className="bg-[#060B19] rounded-xl border border-white/[0.07] p-4 mb-6 text-left space-y-1">
          <div className="text-[11px] font-bold text-[#F5C451] uppercase tracking-wider">
            Reset Schedule
          </div>
          <p className="text-xs text-slate-400 leading-normal">
            Firebase free quotas reset automatically every 24 hours (Midnight PST).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => window.location.reload()}
            className="flex-1 h-11 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold uppercase tracking-wider text-xs cursor-pointer transition-colors"
          >
            Refresh Page
          </button>

          <button
            onClick={resetQuotaError}
            className="h-11 px-5 bg-[#101A33] border border-white/10 hover:bg-white/10 text-slate-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
