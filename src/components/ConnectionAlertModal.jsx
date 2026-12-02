import React, { useEffect, useRef, useState } from 'react';
import { Home, RefreshCw, Radio, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { useConnectionAlert } from '../contexts/ConnectionAlertContext';

const AUTO_RETRY_SECONDS = 30;

const COPY = {
  capacity: {
    badge: 'Cloud Capacity Reached',
    title: 'Cloud Server Full',
    body: 'Firebase’s free plan (100 simultaneous managers) is currently full. Your internet is fine.',
    hint: 'Seats free up as managers leave, or switch to zero-cloud Hotspot Mode below:',
  },
  unreachable: {
    badge: 'Server Unreachable',
    title: 'Can’t Reach Cloud',
    body: 'We couldn’t reach the cloud auction server right now. Your internet is fine.',
    hint: 'Wait for auto-reconnect, or switch to zero-cloud Hotspot Mode below:',
  },
};

function AlertDialog({ problem }) {
  const { retry } = useConnectionAlert();
  const retryButtonRef = useRef(null);
  const retriedRef = useRef(false);
  const [secondsLeft, setSecondsLeft] = useState(AUTO_RETRY_SECONDS);

  const goHome = () => {
    window.location.href = '/';
  };

  const playHotspotMode = () => {
    window.location.href = '/rooms?mode=hotspot';
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    retryButtonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setSecondsLeft((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (secondsLeft > 0 || retriedRef.current) return;
    retriedRef.current = true;
    retry();
  }, [secondsLeft, retry]);

  const copy = COPY[problem] ?? COPY.unreachable;

  return (
    <div className="fixed inset-0 z-[99999] flex items-end justify-center bg-[#060B19]/90 font-sans backdrop-blur-xl sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connection-alert-title"
        aria-describedby="connection-alert-body"
        className="relative flex max-h-[100dvh] w-full flex-col sm:max-h-[calc(100dvh_-_2rem)] sm:max-w-md"
      >
        <div className="relative flex min-h-0 flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#0B1224] shadow-2xl sm:rounded-2xl">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-6 text-left">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#F5C451] bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-2.5 py-0.5 rounded-full mb-2">
              {copy.badge}
            </span>
            <h2
              id="connection-alert-title"
              className="font-display text-2xl font-extrabold uppercase text-white mb-2"
            >
              {copy.title}
            </h2>

            <p id="connection-alert-body" className="text-xs sm:text-sm leading-relaxed text-slate-300">
              {copy.body}
            </p>

            <div className="my-4 border-t border-white/[0.08] pt-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-white">Play Hotspot &amp; Wi-Fi Mode</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Zero Limits
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Host an auction on your mobile hotspot or local Wi-Fi with sub-5ms response and zero cloud limits.
              </p>

              <div className="mt-2.5 flex items-center gap-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 size={12} /> No server cap
                </span>
                <span className="flex items-center gap-1 text-[#F5C451] font-medium">
                  <Zap size={12} /> Zero lag
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400">{copy.hint}</p>
          </div>

          <div className="shrink-0 border-t border-white/[0.07] px-6 pb-[calc(1.25rem_+_env(safe-area-inset-bottom))] pt-4 sm:pb-6 space-y-2.5">
            <button
              type="button"
              onClick={playHotspotMode}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-xs font-bold uppercase tracking-wider text-[#060B19] transition-colors cursor-pointer"
            >
              <Radio size={14} />
              <span>Play Hotspot Mode</span>
              <ArrowRight size={13} />
            </button>

            <div className="flex gap-2">
              <button
                ref={retryButtonRef}
                type="button"
                onClick={retry}
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#101A33] text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reconnect Cloud</span>
              </button>

              <button
                type="button"
                onClick={goHome}
                aria-label="Go to home page"
                title="Home"
                className="flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#101A33] text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-1">
              <p className="text-center text-[11px] text-slate-500 mb-1.5 font-mono">
                Cloud auto-retry in {secondsLeft}s
              </p>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-1000 ease-linear"
                  style={{ width: `${Math.max(0, secondsLeft / AUTO_RETRY_SECONDS) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConnectionAlertModal() {
  const { problem } = useConnectionAlert();
  if (!problem) return null;
  return <AlertDialog key={problem} problem={problem} />;
}
