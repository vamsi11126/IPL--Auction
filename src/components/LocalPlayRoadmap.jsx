import React, { useState } from 'react';
import {
  Radio,
  Wifi,
  Smartphone,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const LocalPlayRoadmap = ({
  onSelectOfflineMode,
  collapsible = true,
  defaultOpen = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (collapsible && !isOpen) {
    return (
      <div className={`w-full ${className}`}>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full p-3.5 sm:p-4 rounded-xl bg-[#101A33]/50 border border-white/[0.08] hover:border-[#D4AF37]/40 transition-all flex items-center justify-between gap-3 text-left group cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/25 flex items-center justify-center text-[#F5C451] shrink-0">
              <Radio size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-white group-hover:text-[#F5C451] transition-colors">
                  Host Offline over Mobile Hotspot
                </span>
                <span className="text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  Zero Data • Sub-5ms
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                Play locally with friends on phone hotspot — no internet or cloud limits.
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-[#F5C451] bg-[#D4AF37]/10 px-3 py-1.5 rounded-lg border border-[#D4AF37]/25">
            <span>Guide</span>
            <ChevronDown size={14} />
          </div>
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="How to play offline with mobile hotspot"
      className={`w-full rounded-2xl border border-white/[0.08] bg-[#060B19]/70 p-4 sm:p-6 ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-semibold text-[#F5C451] bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
              <Wifi size={10} /> Local Hotspot Protocol
            </span>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              100% Free
            </span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-white">
            Play over <span className="text-[#D4AF37]">Hotspot & Wi-Fi</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Host auctions directly on your phone hotspot with zero cloud caps and sub-5ms local latency.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2 self-start md:self-center">
          {onSelectOfflineMode && (
            <button
              type="button"
              onClick={onSelectOfflineMode}
              className="px-3.5 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>Select Hotspot</span>
              <ArrowRight size={13} />
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#101A33] hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer border border-white/10"
            >
              <span>Hide</span>
              <ChevronUp size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#0B1224] border border-white/[0.07] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-[#F5C451]">STEP 01</span>
              <Smartphone size={15} className="text-slate-400" />
            </div>
            <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Turn On Mobile Hotspot</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Enable your phone hotspot or join any shared Wi-Fi. No cellular data balance required.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-white/[0.06] text-[10px] text-emerald-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 size={12} />
            <span>Zero data consumed</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0B1224] border border-white/[0.07] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-[#F5C451]">STEP 02</span>
              <Wifi size={15} className="text-slate-400" />
            </div>
            <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Friends Connect Wi-Fi</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Friends connect their devices to your hotspot. Works across Android, iOS, Windows, and Mac.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-white/[0.06] text-[10px] text-blue-400 font-medium flex items-center gap-1.5">
            <ShieldCheck size={12} />
            <span>Instant local link</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0B1224] border border-white/[0.07] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-[#F5C451]">STEP 03</span>
              <Zap size={15} className="text-slate-400" />
            </div>
            <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Bid with Zero Lag</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Select Hotspot Wi-Fi mode when creating a room and share the generated code.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-white/[0.06] text-[10px] text-[#F5C451] font-medium flex items-center gap-1.5">
            <Sparkles size={12} />
            <span>Sub-5ms paddle latency</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocalPlayRoadmap;
