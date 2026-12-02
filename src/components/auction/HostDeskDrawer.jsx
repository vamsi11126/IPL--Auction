import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Pause, PlayCircle, XCircle, Users, Sliders } from 'lucide-react';
import { TEAMS } from '../../data/teams';

const HostDeskDrawer = ({
  isOpen,
  onClose,
  displayAuctionState,
  currentAuction,
  id,
  pauseAuction,
  resumeAuction,
  setShowEndConfirm,
  updateRoomSettings,
  kickPlayer,
  setError,
}) => {
  const [timerVal, setTimerVal] = useState(currentAuction?.settings?.bidTimer || 10);
  const isPaused = displayAuctionState?.status === 'paused';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-[#060B19]/80 backdrop-blur-md flex justify-end">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="w-full max-w-md bg-[#0B1224] border-l border-white/10 h-full flex flex-col p-6 shadow-2xl overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5C451]">
              <Sliders size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Host Control Desk</h3>
              <p className="text-[11px] text-slate-400">Manage auction pace & managers</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#101A33] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Auction Flow */}
        <div className="space-y-3 mb-6">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Auction Flow
          </span>
          <div className="grid grid-cols-2 gap-3">
            {isPaused ? (
              <button
                onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  resumeAuction(id);
                }}
                className="py-3 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <PlayCircle size={15} /> Resume
              </button>
            ) : (
              <button
                onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  pauseAuction(id);
                }}
                className="py-3 px-4 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/35 text-[#F5C451] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Pause size={15} /> Pause
              </button>
            )}

            <button
              onClick={() => {
                setShowEndConfirm(true);
                onClose();
              }}
              className="py-3 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <XCircle size={15} /> End Auction
            </button>
          </div>
        </div>

        {/* Bid Pacing */}
        <div className="bg-[#060B19]/70 border border-white/[0.08] rounded-xl p-4 mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Round Bid Timer
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8]/20 border border-[#3B82F6]/30 text-blue-300 font-mono font-bold text-xs">
              {timerVal}s
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="60"
            value={timerVal}
            onChange={(e) => setTimerVal(parseInt(e.target.value))}
            className="w-full accent-[#D4AF37] bg-white/10 h-1.5 rounded-lg cursor-pointer"
          />
          <button
            onClick={async () => {
              await updateRoomSettings(id, { ...currentAuction?.settings, bidTimer: timerVal });
            }}
            className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] rounded-lg font-bold text-xs cursor-pointer transition-colors"
          >
            Apply Bid Timer
          </button>
        </div>

        {/* Participants */}
        <div className="space-y-3 flex-1 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Room Managers
            </span>
            <span className="text-xs text-slate-400">
              {currentAuction?.players?.length || 0} Connected
            </span>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto custom-scrollbar">
            {(currentAuction?.players || []).map((player) => {
              const teamObj = TEAMS.find((t) => t.id === player.team);
              return (
                <div
                  key={player.id}
                  className="p-3 rounded-xl bg-[#060B19]/60 border border-white/[0.06] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#101A33] p-1 flex items-center justify-center shrink-0">
                      {teamObj ? (
                        <img
                          src={teamObj.logo}
                          alt={teamObj.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Users size={15} className="text-slate-500" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {player.name}{' '}
                        {player.isHost && (
                          <strong className="text-[#F5C451] text-[10px]">(Host)</strong>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {player.teamName || 'Spectator'}
                      </span>
                    </div>
                  </div>

                  {!player.isHost && (
                    <button
                      onClick={async () => {
                        if (window.confirm(`Kick ${player.name} from auction?`)) {
                          try {
                            await kickPlayer(id, player);
                          } catch {
                            setError('Failed to kick player.');
                            setTimeout(() => setError(''), 3000);
                          }
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Kick
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default HostDeskDrawer;
