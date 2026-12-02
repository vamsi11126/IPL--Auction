import React, { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Gavel, ChevronRight, Trophy } from 'lucide-react';
import { TEAMS } from '../data/teams';

const GAME_TIPS = [
  'TIP: Hosting a room is free. Tap Create Room, pick your franchise, and share the 6-character code with your crew.',
  'TIP: Playing solo? Hit Fill Bots in the lobby to let smart AI managers fill every empty franchise instantly.',
  'TIP: Public rooms are listed in the Public Lobbies tab — jump into an open auction without needing a room code.',
  'TIP: Watch your purse. Reserve budget for your mandatory squad slots so you are never priced out late.',
  'DID YOU KNOW: CrickAuction enforces the overseas quota automatically — max 8 in Mega, 4 in Classic, 2 in Sprint.',
  'TIP: Toggle your room Public or Private before starting so only the right managers can join.',
  'DID YOU KNOW: Every completed auction is saved to your History tab with full squads, spends, and ratings.',
  'TIP: No account needed — continue as a guest manager and start bidding in seconds.',
];

const PageLoader = ({ isGame = false }) => {
  const [, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const skippedIntro = useSkippedLocalState();

  const isGameMode = isGame || (typeof window !== 'undefined' && window.location.pathname === '/');

  useEffect(() => {
    if (!isGameMode) return;

    let progressInterval = null;
    let simulatedInterval = null;
    const finishLoading = () => {
      setProgress(100);
      setIsLoaded(true);
      setShowLoader(false);
      if (progressInterval) clearInterval(progressInterval);
      if (simulatedInterval) clearInterval(simulatedInterval);
    };

    const startRealProgress = () => {
      progressInterval = setInterval(() => {
        setProgress((prev) => (prev >= 95 ? prev : prev + 0.5));
      }, 30);
    };

    const simulatedStep = 100 / (2000 / 30);
    simulatedInterval = setInterval(() => {
      setProgress((prev) => (prev >= 95 ? prev : Math.min(prev + simulatedStep, 95)));
    }, 30);

    const switchTimeout = setTimeout(() => {
      if (simulatedInterval) clearInterval(simulatedInterval);
      startRealProgress();
      if (document.readyState === 'complete') {
        finishLoading();
      } else {
        window.addEventListener('load', finishLoading);
      }
    }, 2000);

    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % GAME_TIPS.length);
    }, 10000);

    const handleKeyDown = (e) => {
      if (e.key === 'x' || e.key === 'X' || e.key === 'Enter') {
        setIsLoaded(true);
        setProgress(100);
        document.dispatchEvent(new CustomEvent('skipIntro'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (simulatedInterval) clearInterval(simulatedInterval);
      if (switchTimeout) clearTimeout(switchTimeout);
      clearInterval(tipTimer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('load', finishLoading);
    };
  }, [isGameMode]);

  const handleContinue = () => {
    setIsLoaded(true);
    setProgress(100);
    document.dispatchEvent(new CustomEvent('skipIntro'));
  };

  if (isGameMode && !skippedIntro) {
    return (
      <motion.div className="fixed inset-0 z-[9999] bg-[#060B19] flex flex-col justify-between p-6 md:p-10 overflow-hidden select-none font-sans text-white">
        {/* Stadium Backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/hero-stadium.jpg"
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060B19] via-[#060B19]/70 to-[#060B19]/85" />
        </div>

        {/* Top Header */}
        <div className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5C451]">
              <Gavel size={16} />
            </span>
            <div>
              <span className="font-display text-xl font-extrabold uppercase tracking-wide text-white block leading-none">
                CRICK<span className="text-[#D4AF37]">AUCTION</span>
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 block mt-0.5">
                IPL 2026 Arena
              </span>
            </div>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F5C451]">
            <Trophy size={12} />
            <span>Official Simulator</span>
          </div>
        </div>

        {/* Center IPL Showcase */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-2xl mb-5 bg-[#0B1224]">
            <img
              src="/images/trophy-stage.jpg"
              alt="IPL Championship Trophy"
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-none text-white">
            IPL 2026 <span className="ipl-text-gradient">Mega Auction</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-2.5 max-w-md">
            10 Franchises • <span className="font-mono text-[#F5C451]">₹120 Cr</span> Purse • Real-Time Bidding Arena
          </p>

          {/* 10 IPL Franchise Crests */}
          <div className="mt-6 grid grid-cols-5 sm:grid-cols-10 gap-2 w-full max-w-2xl">
            {TEAMS.map((team) => (
              <div
                key={team.id}
                className="rounded-xl border border-white/[0.08] bg-[#0B1224]/85 backdrop-blur-md p-2 flex flex-col items-center justify-center"
              >
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center p-1 mb-1"
                  style={{
                    backgroundColor: `${team.hex}22`,
                    border: `1px solid ${team.hex}45`,
                  }}
                >
                  <img
                    src={team.logo}
                    alt={team.id}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-200">{team.id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar & Tip */}
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-5">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div className="max-w-xl bg-[#0B1224]/90 border border-white/[0.08] border-l-2 border-l-[#D4AF37] p-4 rounded-xl backdrop-blur-md">
              <span className="text-[10px] font-bold tracking-[0.18em] text-[#D4AF37] uppercase block mb-1">
                Match Briefing
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-200 leading-relaxed">
                {GAME_TIPS[tipIndex]}
              </p>
            </div>

            <div className="self-end md:self-auto flex items-center gap-4">
              <AnimatePresence mode="wait">
                {!isLoaded && showLoader ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-3 bg-[#0B1224] border border-white/[0.08] px-4 py-2.5 rounded-xl"
                  >
                    <span className="text-xs font-semibold text-slate-300 tracking-wide">
                      Preparing Arena
                    </span>
                    <div className="w-4 h-4 rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37] animate-spin" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="enter"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <button
                      onClick={handleContinue}
                      className="group flex items-center gap-2 bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <span>Enter Auction Room</span>
                      <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="w-full h-[2px] bg-white/[0.06] rounded-full overflow-hidden">
            <div className="h-full w-full bg-gradient-to-r from-[#1D4ED8] via-[#D4AF37] to-[#F5C451]" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-[#060B19] flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 rounded-full border-2 border-[#D4AF37]/20 border-t-[#D4AF37] animate-spin" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Loading Arena
        </span>
      </div>
    </div>
  );
};

const useSkippedLocalState = () => {
  const [skipped, setSkipped] = useState(false);
  useEffect(() => {
    const handleSkip = () => setSkipped(true);
    document.addEventListener('skipIntro', handleSkip);
    return () => document.removeEventListener('skipIntro', handleSkip);
  }, []);
  return skipped;
};

export default PageLoader;
