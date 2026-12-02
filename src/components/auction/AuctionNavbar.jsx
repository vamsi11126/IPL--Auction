import React from 'react';
import {
  Copy,
  CheckCircle2,
  Eye,
  Settings as SettingsIcon,
  Home,
  Sliders,
  Gavel,
  Users,
  BookOpen,
  MessageSquare,
} from 'lucide-react';
import { formatCrores } from '../../lib/auctionDisplay';

const AuctionNavbar = ({
  id,
  copied,
  copyRoomId,
  spectateMode,
  currentAuction,
  team,
  isAdmin,
  activeScreen,
  setActiveScreen,
  setShowHostDesk,
  showSettings,
  setShowSettings,
  navigate,
}) => {
  const tabs = [
    { id: 'arena', label: 'Arena', icon: Gavel },
    { id: 'squads', label: 'Squads', icon: Users },
    { id: 'catalog', label: 'Catalog', icon: BookOpen },
    { id: 'war-room', label: 'War Room', icon: MessageSquare },
  ];

  return (
    <>
      <header className="w-full h-14 bg-[#060B19]/65 backdrop-blur-2xl border-b border-white/[0.08] flex items-center justify-between px-3 sm:px-6 z-50 shrink-0 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={copyRoomId}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0B1224] hover:bg-[#101A33] border border-white/10 rounded-lg transition-colors cursor-pointer text-slate-200"
            title="Click to copy Room Code"
          >
            <span className="font-mono font-bold text-xs text-white">#{id}</span>
            {copied ? (
              <CheckCircle2 size={13} className="text-emerald-400" />
            ) : (
              <Copy size={13} className="text-slate-400" />
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#0B1224] border border-white/[0.07] rounded-full text-[11px] font-medium text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{currentAuction?.players?.filter((p) => p.team).length || 0}/10 Teams</span>
          </div>

          {spectateMode && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 bg-blue-500/15 border border-blue-500/30 text-blue-300 font-semibold text-[10px] rounded-full">
              <Eye size={11} /> Spectating
            </span>
          )}
        </div>

        <nav className="hidden md:flex items-center p-1 bg-[#0B1224] border border-white/[0.08] rounded-xl">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeScreen === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveScreen(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D4AF37] text-[#060B19]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {team && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0B1224] border border-white/10 rounded-lg">
              <span className="text-xs font-bold text-white">{team.teamId}</span>
              <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                ₹{formatCrores(team.budgetRemaining, 1)}Cr
              </span>
            </div>
          )}

          {isAdmin && (
            <button
              onClick={() => setShowHostDesk(true)}
              className="px-3 py-1.5 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/35 text-[#F5C451] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Host Control Desk"
            >
              <Sliders size={13} />
              <span className="hidden sm:inline">Host Desk</span>
            </button>
          )}

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              showSettings
                ? 'bg-[#101A33] text-white border-[#D4AF37]/40'
                : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/10'
            }`}
            title="Audio & Voice Settings"
          >
            <SettingsIcon size={15} />
          </button>

          <button
            onClick={() => navigate('/')}
            className="p-2 bg-[#0B1224] hover:bg-[#101A33] border border-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Leave to Home"
          >
            <Home size={15} />
          </button>
        </div>
      </header>

      {/* Bottom Mobile Tab Bar */}
      <div className="flex md:hidden fixed bottom-0 inset-x-0 bg-[#060B19]/95 backdrop-blur-xl border-t border-white/[0.08] z-50 h-14 items-center justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveScreen(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#F5C451]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon size={17} />
              <span className="text-[10px] font-semibold mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};

export default AuctionNavbar;
