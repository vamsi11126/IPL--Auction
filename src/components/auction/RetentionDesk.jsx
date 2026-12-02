import React, { useState, useMemo, useEffect } from 'react';
import { TEAMS } from '../../data/teams';
import { IPL_FRANCHISE_ROSTERS } from '../../data/teamRosters';
import {
  ShieldCheck,
  Check,
  AlertCircle,
  RotateCcw,
  Save,
  Loader2,
  Search,
  Trash2,
  Plus,
} from 'lucide-react';

export default function RetentionDesk({
  roomId,
  currentAuction,
  currentUserPlayer,
  roomTeams = [],
  saveTeamRetentions,
  isAdmin,
}) {
  const isMega = (currentAuction?.auctionType || 'mega') === 'mega';

  const [selectedTeamId, setSelectedTeamId] = useState(() => {
    return currentUserPlayer?.team || 'MI';
  });

  useEffect(() => {
    if (currentUserPlayer?.team) {
      setSelectedTeamId(currentUserPlayer.team);
    }
  }, [currentUserPlayer?.team]);

  const activeTeamInfo = useMemo(() => {
    return TEAMS.find((t) => t.id === selectedTeamId) || TEAMS[0];
  }, [selectedTeamId]);

  const activeTeamDoc = useMemo(() => {
    return roomTeams.find((t) => t.teamId === selectedTeamId);
  }, [roomTeams, selectedTeamId]);

  const isBotTeam = activeTeamDoc?.userId?.startsWith('bot_') || activeTeamDoc?.isBot;

  const franchiseRoster = useMemo(() => {
    return IPL_FRANCHISE_ROSTERS[selectedTeamId] || [];
  }, [selectedTeamId]);

  const [retainedSet, setRetainedSet] = useState(() => {
    if (activeTeamDoc?.retainedIds && Array.isArray(activeTeamDoc.retainedIds)) {
      return new Set(activeTeamDoc.retainedIds);
    }
    if (isBotTeam) {
      const def = franchiseRoster.filter((p) => p.defaultRetained).map((p) => p.id);
      return new Set(def);
    }
    return new Set();
  });

  useEffect(() => {
    if (activeTeamDoc?.retainedIds && Array.isArray(activeTeamDoc.retainedIds)) {
      setRetainedSet(new Set(activeTeamDoc.retainedIds));
    } else if (isBotTeam) {
      const def = (IPL_FRANCHISE_ROSTERS[selectedTeamId] || [])
        .filter((p) => p.defaultRetained)
        .map((p) => p.id);
      setRetainedSet(new Set(def));
    } else {
      setRetainedSet(new Set());
    }
  }, [selectedTeamId, activeTeamDoc?.retainedIds, isBotTeam]);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [errorMsg, setErrorMsg] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const retainedList = useMemo(() => {
    return franchiseRoster.filter((p) => retainedSet.has(p.id));
  }, [franchiseRoster, retainedSet]);

  const totalDeduction = useMemo(() => {
    return retainedList.reduce((sum, p) => sum + (p.retentionPrice || 0), 0);
  }, [retainedList]);

  const remainingPurse = useMemo(() => {
    return Math.max(0, 120.0 - totalDeduction);
  }, [totalDeduction]);

  const slotsToBuy = useMemo(() => {
    return Math.max(0, 25 - retainedList.length);
  }, [retainedList.length]);

  const canEdit = useMemo(() => {
    if (isAdmin) return true;
    if (currentUserPlayer?.team === selectedTeamId) return true;
    return false;
  }, [isAdmin, currentUserPlayer?.team, selectedTeamId]);

  const togglePlayerRetention = async (player) => {
    if (!canEdit) {
      setErrorMsg('Only the manager of this franchise (or the room host) can modify retentions.');
      setTimeout(() => setErrorMsg(''), 3500);
      return;
    }

    const next = new Set(retainedSet);
    if (next.has(player.id)) {
      next.delete(player.id);
    } else {
      if (isMega && next.size >= 6) {
        setErrorMsg('Mega Auction rules allow a maximum of 6 retentions per franchise.');
        setTimeout(() => setErrorMsg(''), 3500);
        return;
      }
      next.add(player.id);
    }
    setRetainedSet(next);
    setSaveSuccess(false);

    if (saveTeamRetentions) {
      try {
        await saveTeamRetentions(roomId, selectedTeamId, Array.from(next));
      } catch (e) {
        console.warn('[RetentionDesk] Auto-save background error:', e);
      }
    }
  };

  const handleSave = async () => {
    if (!saveTeamRetentions) return;
    setIsSaving(true);
    setErrorMsg('');
    try {
      await saveTeamRetentions(roomId, selectedTeamId, Array.from(retainedSet));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('[RetentionDesk] Save failed', err);
      setErrorMsg('Failed to save retentions. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearAll = async () => {
    const empty = new Set();
    setRetainedSet(empty);
    setSaveSuccess(false);
    if (saveTeamRetentions) {
      try {
        await saveTeamRetentions(roomId, selectedTeamId, []);
      } catch {
        // non-fatal
      }
    }
  };

  const handleLoadOfficialRetentions = async () => {
    const def = franchiseRoster.filter((p) => p.defaultRetained).map((p) => p.id);
    const next = new Set(def);
    setRetainedSet(next);
    setSaveSuccess(false);
    if (saveTeamRetentions) {
      try {
        await saveTeamRetentions(roomId, selectedTeamId, def);
      } catch {
        // non-fatal
      }
    }
  };

  const filteredRoster = useMemo(() => {
    return franchiseRoster.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'All' || p.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [franchiseRoster, search, roleFilter]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Franchise Roster
          </span>
          <span className="text-xs font-semibold text-[#F5C451]">{activeTeamInfo.name}</span>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {TEAMS.map((t) => {
            const isSelected = selectedTeamId === t.id;
            const isMine = currentUserPlayer?.team === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTeamId(t.id)}
                className={`p-1.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-[#101A33] border-[#D4AF37]'
                    : 'bg-[#060B19]/60 border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-white/5 p-1 flex items-center justify-center mb-0.5">
                  <img src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                </div>
                <span className="text-[10px] font-bold text-white truncate max-w-full">
                  {t.id}
                </span>
                {isMine && (
                  <span
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#0B1224]"
                    title="Your Franchise"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#060B19]/70 border border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/25 flex items-center justify-center text-[#F5C451] shrink-0 mt-0.5">
            <ShieldCheck size={16} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span>{isMega ? 'Mega Auction Retentions' : 'Mini Auction Releases'}</span>
              {canEdit ? (
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-full font-semibold">
                  Editable
                </span>
              ) : (
                <span className="text-[10px] bg-white/5 text-slate-400 px-2 py-0.5 rounded-full font-semibold">
                  View Only
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              {isMega
                ? 'Retain up to 6 players. Unselected players enter the open auction pool.'
                : 'Select players to keep. Released players enter the open auction pool.'}
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end flex-wrap">
            <button
              type="button"
              onClick={handleClearAll}
              className="px-2.5 py-1.5 rounded-lg bg-[#101A33] hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 size={12} />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={handleLoadOfficialRetentions}
              className="px-2.5 py-1.5 rounded-lg bg-[#101A33] hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Official</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                saveSuccess
                  ? 'bg-emerald-500 text-[#060B19]'
                  : 'bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19]'
              }`}
            >
              {isSaving ? (
                <Loader2 size={12} className="animate-spin" />
              ) : saveSuccess ? (
                <Check size={12} strokeWidth={3} />
              ) : (
                <Save size={12} />
              )}
              <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="p-2.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06] text-center">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Retained</span>
          <span className="text-sm font-mono font-bold text-white tabular-nums">
            {retainedList.length} {isMega ? '/ 6' : ''}
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06] text-center">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Deducted</span>
          <span className="text-sm font-mono font-bold text-[#F5C451] tabular-nums">
            ₹{totalDeduction.toFixed(2)} Cr
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06] text-center">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Purse Left</span>
          <span className="text-sm font-mono font-bold text-emerald-400 tabular-nums">
            ₹{remainingPurse.toFixed(2)} Cr
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06] text-center">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Open Slots</span>
          <span className="text-sm font-mono font-bold text-blue-400 tabular-nums">{slotsToBuy}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="relative w-full sm:w-56">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search roster..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#060B19] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', 'Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                roleFilter === role
                  ? 'bg-[#D4AF37]/15 text-[#F5C451] border border-[#D4AF37]/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
        {filteredRoster.map((player) => {
          const isRetained = retainedSet.has(player.id);
          return (
            <div
              key={player.id}
              onClick={() => togglePlayerRetention(player)}
              className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                isRetained
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-[#060B19]/60 border-white/[0.06] hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#101A33] border border-white/[0.08] p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={player.image}
                    alt={player.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.src = 'https://documents.iplt20.com/ipl/IPLHeadshot2025/12.png';
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate max-w-[130px]">
                      {player.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#F5C451]">★{player.rating}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span>{player.role}</span>
                    <span>•</span>
                    <span>{player.type === 'Overseas' ? 'OS' : 'IND'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 gap-1">
                <span className="text-xs font-bold text-[#F5C451] font-mono tabular-nums">
                  ₹{player.retentionPrice ? player.retentionPrice.toFixed(2) : '2.00'} Cr
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 ${
                    isRetained
                      ? 'bg-emerald-500 text-[#060B19]'
                      : 'bg-[#101A33] text-slate-400 border border-white/10'
                  }`}
                >
                  {isRetained ? (
                    <>
                      <Check size={10} strokeWidth={3} />
                      <span>Retained</span>
                    </>
                  ) : (
                    <>
                      <Plus size={10} />
                      <span>Retain</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
