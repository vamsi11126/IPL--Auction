import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Pause } from 'lucide-react';
import { TEAMS } from '../../data/teams';
import { IPL_PLAYERS } from '../../data/players';
import { formatCrores, toFiniteNumber, countOverseas } from '../../lib/auctionDisplay';

const ArenaView = ({
  currentPlayer,
  displayAuctionState,
  team,
  currentAuction,
  user,
  spectateMode,
  isTimerPaused,
  inLastCall,
  secondsRemaining,
  timerPercent,
  nextBidAmount,
  handleBid,
  isBiddingInFlight,
}) => {
  const isSold = displayAuctionState?.status === 'sold';
  const isUnsold = displayAuctionState?.status === 'unsold';
  const isLeadingBidder = displayAuctionState?.highBidderId === user?.uid;
  const leadingTeam = TEAMS.find((t) => t.id === displayAuctionState?.highBidderTeamId);

  const getKeyStats = (player) => {
    const stats = player?.stats || {};
    const role = player?.role?.toLowerCase() || '';

    if (role.includes('bowl')) {
      return [
        { label: 'Wickets', value: stats.wickets ?? '—', color: 'text-emerald-400' },
        { label: 'Economy', value: stats.econ ?? '—', color: 'text-blue-300' },
      ];
    }
    if (role.includes('all')) {
      return [
        { label: 'Runs', value: stats.runs ?? '—', color: 'text-[#F5C451]' },
        { label: 'Wickets', value: stats.wickets ?? '—', color: 'text-emerald-400' },
      ];
    }
    if (role.includes('keeper')) {
      return [
        { label: 'Runs', value: stats.runs ?? '—', color: 'text-[#F5C451]' },
        { label: 'Matches', value: stats.matches ?? '—', color: 'text-blue-300' },
      ];
    }
    return [
      { label: 'Runs', value: stats.runs ?? '—', color: 'text-[#F5C451]' },
      { label: 'Strike Rate', value: stats.sr ?? '—', color: 'text-blue-300' },
    ];
  };

  const keyStats = getKeyStats(currentPlayer);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 flex flex-col items-center justify-between custom-scrollbar w-full max-w-4xl mx-auto">
      {/* Status Bar */}
      <div className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-[#0B1224] border border-white/[0.08] rounded-xl mb-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5C451] font-semibold text-[11px] rounded-full">
            {currentPlayer?.set || 'Pool Player'}
          </span>
          <span className="text-xs text-slate-400">
            Base:{' '}
            <strong className="font-mono text-white tabular-nums">
              ₹{formatCrores(currentPlayer?.basePrice)} Cr
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isSold && (
            <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider rounded-full">
              Sold
            </span>
          )}
          {isUnsold && (
            <span className="px-2.5 py-0.5 bg-red-500/15 text-red-400 border border-red-500/30 text-[10px] font-bold uppercase tracking-wider rounded-full">
              Unsold
            </span>
          )}
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <span className="hidden sm:inline">High Bidder:</span>
            <span className="px-2 py-0.5 rounded-md bg-[#101A33] font-semibold text-emerald-400 max-w-[140px] truncate">
              {displayAuctionState?.highBidderName || 'None'}
            </span>
          </span>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[340px]">
        <AnimatePresence mode="wait">
          {isSold || isUnsold ? (
            <motion.div
              key="celebration-card"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="w-full max-w-md mx-auto"
            >
              <div className="relative w-full rounded-2xl overflow-hidden bg-[#0B1224] border border-white/15 p-6 shadow-2xl text-center">
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      isSold && leadingTeam?.hex
                        ? `radial-gradient(circle at top, ${leadingTeam.hex}35, transparent 70%)`
                        : 'radial-gradient(circle at top, rgba(239,68,68,0.22), transparent 70%)',
                  }}
                />

                <div className="relative z-10 flex flex-col items-center gap-3">
                  {isSold && leadingTeam ? (
                    <div className="w-14 h-14 bg-[#101A33] rounded-xl p-2 border border-white/10 flex items-center justify-center">
                      <img
                        src={leadingTeam.logo}
                        alt={leadingTeam.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 bg-red-500/10 rounded-xl p-2 border border-red-500/25 flex items-center justify-center text-2xl">
                      🏏
                    </div>
                  )}

                  <div className="relative w-32 h-32 my-1">
                    <img
                      src={currentPlayer?.image}
                      className="relative w-full h-full object-contain z-10"
                      alt={currentPlayer?.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          'https://api.dicebear.com/7.x/initials/svg?seed=' +
                          encodeURIComponent(currentPlayer?.name || 'Player');
                      }}
                    />
                  </div>

                  <h2 className="font-display text-3xl font-extrabold uppercase text-white tracking-tight">
                    {currentPlayer?.name}
                  </h2>
                  <p className="text-xs font-medium text-slate-400">
                    {currentPlayer?.role} • {currentPlayer?.country}
                  </p>

                  <div
                    className={`w-full py-3.5 px-4 rounded-xl mt-2 border ${
                      isSold
                        ? 'bg-[#060B19]/80 border-[#D4AF37]/30'
                        : 'bg-red-500/10 border-red-500/25'
                    }`}
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                      {isSold
                        ? `Sold to ${displayAuctionState?.highBidderName || leadingTeam?.name}`
                        : 'Auction Outcome'}
                    </span>
                    <span
                      className={`font-mono text-2xl font-bold tabular-nums ${
                        isSold ? 'text-[#F5C451]' : 'text-red-400'
                      }`}
                    >
                      {isSold ? `₹${formatCrores(displayAuctionState?.currentBid)} Cr` : 'UNSOLD'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="player-live-card"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full bg-[#0B1224] border border-white/[0.09] rounded-2xl overflow-hidden shadow-2xl relative"
            >
              {leadingTeam?.hex && (
                <div
                  className="absolute inset-0 pointer-events-none opacity-45"
                  style={{
                    background: `radial-gradient(circle at top right, ${leadingTeam.hex}25, transparent 60%)`,
                  }}
                />
              )}

              {isTimerPaused && (
                <div className="absolute inset-0 bg-[#060B19]/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-2">
                  <div className="bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F5C451] px-5 py-2 rounded-full font-bold text-xs tracking-widest uppercase flex items-center gap-2">
                    <Pause size={16} /> Auction Paused
                  </div>
                  <p className="text-slate-400 text-xs">Waiting for host to resume...</p>
                </div>
              )}

              {/* Timer Bar */}
              <div className="h-1 w-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: `${timerPercent}%` }}
                  className={`h-full transition-colors duration-500 ${
                    isTimerPaused
                      ? 'bg-slate-500'
                      : secondsRemaining < 5
                      ? 'bg-red-500'
                      : 'bg-[#D4AF37]'
                  }`}
                />
              </div>

              <div className="relative z-10 p-5 sm:p-7 flex flex-col md:flex-row items-center gap-6">
                {/* Player Portrait */}
                <div className="w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 bg-[#060B19] border border-white/[0.08] rounded-2xl overflow-hidden shrink-0 flex items-center justify-center p-2">
                  <img
                    src={currentPlayer?.image}
                    alt={currentPlayer?.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        'https://api.dicebear.com/7.x/initials/svg?seed=' +
                        encodeURIComponent(currentPlayer?.name || 'Player');
                    }}
                  />
                </div>

                {/* Details */}
                <div className="flex-1 w-full flex flex-col gap-4 text-center md:text-left">
                  <div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8]/20 border border-[#3B82F6]/30 text-blue-300 text-[11px] font-semibold">
                        {currentPlayer?.role}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 text-[11px] font-semibold">
                        {currentPlayer?.country}
                      </span>
                      {currentPlayer?.type && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-400 text-[11px] font-medium">
                          {currentPlayer?.type}
                        </span>
                      )}
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase text-white tracking-tight leading-none">
                      {currentPlayer?.name}
                    </h1>
                  </div>

                  {/* 2 Key Stats */}
                  <div className="grid grid-cols-2 gap-3 bg-[#060B19]/70 border border-white/[0.07] p-3 rounded-xl max-w-sm mx-auto md:mx-0">
                    {keyStats.map((st, i) => (
                      <div key={i} className="text-center">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
                          {st.label}
                        </span>
                        <span className={`font-mono text-xl font-bold tabular-nums ${st.color}`}>
                          {st.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Current Bid & Clock */}
                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/[0.07]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                        Current Bid
                      </span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                          {displayAuctionState?.currentBid == null
                            ? '—'
                            : `₹${formatCrores(displayAuctionState.currentBid)} Cr`}
                        </span>
                        {leadingTeam && (
                          <div className="flex items-center gap-1.5 bg-[#101A33] border border-white/10 px-2.5 py-1 rounded-lg">
                            <img
                              src={leadingTeam.logo}
                              alt={leadingTeam.name}
                              className="w-4 h-4 object-contain"
                            />
                            <span className="text-[11px] font-bold text-white">
                              {leadingTeam.id}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center border-2 transition-colors ${
                        isTimerPaused
                          ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#F5C451]'
                          : inLastCall
                          ? 'border-red-500 bg-red-500/20 text-red-400 animate-pulse'
                          : secondsRemaining < 5
                          ? 'border-red-500 bg-red-500/10 text-red-400'
                          : 'border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#F5C451]'
                      }`}
                    >
                      {inLastCall ? (
                        <span className="text-[9px] font-bold text-red-400 uppercase text-center px-1 leading-tight">
                          Last Call
                        </span>
                      ) : (
                        <>
                          <span className="font-mono text-lg sm:text-xl font-bold leading-none tabular-nums">
                            {secondsRemaining}
                          </span>
                          <span className="text-[9px] font-semibold uppercase tracking-wider mt-0.5">
                            sec
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action Bar */}
      <div className="w-full pt-4 shrink-0 flex flex-col gap-2.5">
        {team && (
          <div className="w-full flex items-center justify-around bg-[#0B1224] border border-white/[0.08] px-4 py-2.5 rounded-xl text-xs text-slate-400">
            <span>
              Squad:{' '}
              <strong className="font-mono text-white tabular-nums">
                {team.squad?.length || 0}/{toFiniteNumber(currentAuction?.squadLimit, 25)}
              </strong>
            </span>
            <div className="w-px h-3 bg-white/10" />
            <span>
              Overseas:{' '}
              <strong className="font-mono text-blue-300 tabular-nums">
                {countOverseas(team.squad, IPL_PLAYERS)}/
                {toFiniteNumber(currentAuction?.overseasLimit, 8)}
              </strong>
            </span>
            <div className="w-px h-3 bg-white/10" />
            <span>
              Purse:{' '}
              <strong className="font-mono text-emerald-400 tabular-nums">
                ₹
                {formatCrores(
                  team.budgetRemaining ?? toFiniteNumber(currentAuction?.settings?.budget, 120),
                  1
                )}{' '}
                Cr
              </strong>
            </span>
          </div>
        )}

        <button
          onClick={handleBid}
          disabled={
            spectateMode ||
            !team ||
            displayAuctionState?.status !== 'bidding' ||
            isLeadingBidder ||
            isBiddingInFlight
          }
          className={`w-full h-14 sm:h-15 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] select-none ${
            spectateMode
              ? 'bg-[#101A33] text-blue-300 border border-blue-500/25'
              : isLeadingBidder
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35'
              : isTimerPaused
              ? 'bg-[#D4AF37]/10 text-[#F5C451] border border-[#D4AF37]/30 cursor-not-allowed'
              : inLastCall
              ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
              : 'bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19]'
          }`}
        >
          {spectateMode ? (
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <Eye size={16} /> Spectator Mode
            </span>
          ) : isTimerPaused ? (
            'AUCTION PAUSED'
          ) : isLeadingBidder ? (
            'YOU ARE THE HIGHEST BIDDER'
          ) : inLastCall ? (
            <span className="font-mono tabular-nums">
              LAST CALL — BID ₹{formatCrores(nextBidAmount)} Cr
            </span>
          ) : (
            <span className="font-mono tabular-nums">
              PLACE BID — ₹{formatCrores(nextBidAmount)} Cr
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default ArenaView;
