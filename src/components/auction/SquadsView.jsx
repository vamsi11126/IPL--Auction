import React from 'react';
import { TEAMS } from '../../data/teams';
import { IPL_PLAYERS } from '../../data/players';
import { formatCrores, toFiniteNumber, countOverseas, computeTeamSpent } from '../../lib/auctionDisplay';

const ROLES = ['Batsman', 'Wicket-Keeper', 'All-Rounder', 'Bowler'];

const SquadsView = ({
  roomTeams,
  currentAuction,
  user,
  liveTeamRatings,
  selectedTeamId,
  setSelectedTeamId,
}) => {
  const teamsList = liveTeamRatings?.rankedTeams || TEAMS;
  const activeTeam = teamsList.find((t) => t.id === selectedTeamId) || teamsList[0];
  const activeTeamDoc = roomTeams.find((doc) => doc.teamId === activeTeam.id);
  const manager = currentAuction?.players?.find((p) => p.id === activeTeamDoc?.userId);
  const isMyTeam = manager?.id === user?.uid;

  const squadWithDetails = (activeTeamDoc?.squad || []).map((s) => {
    const pid = typeof s === 'string' ? s : s.id;
    const bidVal = typeof s === 'string' ? null : s.bid;
    const pInfo = IPL_PLAYERS.find((pl) => pl.id === pid);
    return { ...pInfo, bidVal };
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar w-full max-w-6xl mx-auto space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
              Franchise Squads
            </h2>
            <p className="text-xs text-slate-400">
              Inspect any franchise roster, remaining purse, and role balance
            </p>
          </div>
          <span className="text-xs font-semibold text-[#F5C451] bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-3 py-1 rounded-full">
            10 Franchises
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {teamsList.map((t) => {
            const tDoc = roomTeams.find((d) => d.teamId === t.id);
            const isSelected = activeTeam.id === t.id;
            const purse =
              tDoc?.budgetRemaining ?? toFiniteNumber(currentAuction?.settings?.budget, 120);

            return (
              <button
                key={t.id}
                onClick={() => setSelectedTeamId(t.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#101A33] border-[#D4AF37]'
                    : 'bg-[#0B1224] border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-white/5 p-1 flex items-center justify-center mb-1">
                  <img src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-bold text-white">{t.id}</span>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  ₹{formatCrores(purse, 0)}Cr
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Franchise Header */}
      <div className="bg-[#0B1224] border border-white/[0.08] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div
            className="w-16 h-16 rounded-xl p-2 shrink-0 flex items-center justify-center"
            style={{
              backgroundColor: `${activeTeam.hex}20`,
              border: `1px solid ${activeTeam.hex}45`,
            }}
          >
            <img src={activeTeam.logo} alt={activeTeam.name} className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                {activeTeam.name}
              </h3>
              {isMyTeam && (
                <span className="px-2.5 py-0.5 bg-[#D4AF37]/15 text-[#F5C451] border border-[#D4AF37]/30 text-[10px] font-semibold rounded-full">
                  Your Team
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Manager: <strong className="text-white">{manager?.name || 'Available / Bot'}</strong>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <div className="bg-[#060B19]/70 border border-white/[0.06] px-4 py-2.5 rounded-xl text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Purse Left
            </span>
            <span className="font-mono text-base font-bold text-emerald-400 tabular-nums">
              ₹
              {formatCrores(
                activeTeamDoc?.budgetRemaining ??
                  toFiniteNumber(currentAuction?.settings?.budget, 120),
                1
              )}{' '}
              Cr
            </span>
          </div>
          <div className="bg-[#060B19]/70 border border-white/[0.06] px-4 py-2.5 rounded-xl text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Spent
            </span>
            <span className="font-mono text-base font-bold text-[#F5C451] tabular-nums">
              ₹
              {formatCrores(
                computeTeamSpent({
                  budget: toFiniteNumber(currentAuction?.settings?.budget, 120),
                  budgetRemaining: activeTeamDoc?.budgetRemaining,
                  spent: activeTeamDoc?.spent,
                }),
                1
              )}{' '}
              Cr
            </span>
          </div>
          <div className="bg-[#060B19]/70 border border-white/[0.06] px-4 py-2.5 rounded-xl text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Squad
            </span>
            <span className="font-mono text-base font-bold text-white tabular-nums">
              {activeTeamDoc?.squad?.length || 0} / {toFiniteNumber(currentAuction?.squadLimit, 25)}
            </span>
          </div>
          <div className="bg-[#060B19]/70 border border-white/[0.06] px-4 py-2.5 rounded-xl text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Overseas
            </span>
            <span className="font-mono text-base font-bold text-blue-300 tabular-nums">
              {countOverseas(activeTeamDoc?.squad, IPL_PLAYERS)} /{' '}
              {toFiniteNumber(currentAuction?.overseasLimit, 8)}
            </span>
          </div>
        </div>
      </div>

      {/* Role Columns */}
      {squadWithDetails.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl bg-[#0B1224]/50">
          <p className="text-xs text-slate-400">No players bought by {activeTeam.name} yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLES.map((role) => {
            const rolePlayers = squadWithDetails.filter((p) => p.role === role);
            return (
              <div
                key={role}
                className="bg-[#0B1224] border border-white/[0.07] rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <span className="text-xs font-bold text-slate-300">{role}s</span>
                  <span className="px-2 py-0.5 bg-[#101A33] text-slate-300 text-[10px] font-mono font-bold rounded-full">
                    {rolePlayers.length}
                  </span>
                </div>

                {rolePlayers.length === 0 ? (
                  <div className="py-6 text-center text-slate-600 text-xs">None</div>
                ) : (
                  <div className="space-y-2">
                    {rolePlayers.map((p, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06]"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-8 h-8 rounded-lg object-contain bg-[#101A33] shrink-0"
                          />
                          <div className="truncate">
                            <span className="text-xs font-semibold text-white block truncate">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-slate-400">{p.country}</span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#F5C451] shrink-0 tabular-nums">
                          {p.bidVal == null ? '—' : `₹${formatCrores(p.bidVal)} Cr`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SquadsView;
