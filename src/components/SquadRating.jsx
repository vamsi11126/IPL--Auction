import React, { useMemo, useState } from 'react';
import { Trophy, Users, Star, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TEAMS } from '../data/teams';
import { evaluateSquadStrength } from '../lib/squadRatingEngine';

const SquadRating = ({ roomTeams = [], currentAuction }) => {
  const [expandedTeamId, setExpandedTeamId] = useState(null);

  const minPlayers = useMemo(() => {
    const type = currentAuction?.auctionType || 'mega';
    if (type === 'mega' || type === 'mini' || type === 'sprint8') return 18;
    if (type === 'sprint11') return 11;
    if (type === 'sprint5') return 5;
    return currentAuction?.settings?.minPlayers || 18;
  }, [currentAuction]);

  const calculatedLeaderboard = useMemo(() => {
    return roomTeams
      .map((team) => {
        const { userId, userName, teamId, squad = [] } = team;
        const teamInfo = TEAMS.find((t) => t.id === teamId);
        const evaluation = evaluateSquadStrength(squad, minPlayers);

        return {
          userId,
          userName: userName || (teamInfo ? teamInfo.name : teamId),
          teamId,
          teamName: teamInfo?.name || teamId,
          teamLogo: teamInfo?.logo || null,
          teamHex: teamInfo?.hex || '#D4AF37',
          overallScore: evaluation.overallScore,
          avgRating: evaluation.overallScore,
          playingXIRating: evaluation.playingXIRating,
          balanceScore: evaluation.balanceScore,
          benchScore: evaluation.benchScore,
          balanceTags: evaluation.balanceTags,
          playingXI: evaluation.playingXI,
          benchCount: evaluation.benchCount,
          overseasCount: evaluation.overseasCount,
          playerCount: evaluation.playerCount,
          isDisqualified: evaluation.isDisqualified,
        };
      })
      .sort((a, b) => {
        if (a.isDisqualified !== b.isDisqualified) return a.isDisqualified ? 1 : -1;
        return b.overallScore - a.overallScore;
      });
  }, [roomTeams, minPlayers]);

  if (roomTeams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-white/10 rounded-2xl bg-[#0B1224]/50">
        <Users className="w-12 h-12 text-slate-600 mb-3" />
        <h3 className="text-base font-bold text-slate-300">No Squads Yet</h3>
        <p className="text-xs text-slate-500 mt-1">
          Squad ratings will appear once franchises start acquiring players.
        </p>
      </div>
    );
  }

  const toggleExpand = (teamId) => {
    setExpandedTeamId((prev) => (prev === teamId ? null : teamId));
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white uppercase flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-[#D4AF37]" />
          <span>Franchise Power Index</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Weighted by Best Playing XI (65%), Tactical Balance (20%), and Bench Depth (15%).
        </p>
      </div>

      <div className="space-y-3">
        {calculatedLeaderboard.map((team, idx) => {
          const isExpanded = expandedTeamId === team.teamId;

          return (
            <motion.div
              key={team.teamId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`w-full rounded-2xl bg-[#0B1224] border transition-all relative overflow-hidden group ${
                team.isDisqualified
                  ? 'border-red-900/40 opacity-75'
                  : idx === 0
                  ? 'border-[#D4AF37]/50'
                  : 'border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div
                onClick={() => toggleExpand(team.teamId)}
                className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-center gap-3.5 relative z-10 min-w-0">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl p-2 flex items-center justify-center shrink-0 relative ${
                      team.isDisqualified ? 'bg-red-950/30 border border-red-900/40' : ''
                    }`}
                    style={
                      !team.isDisqualified
                        ? {
                            backgroundColor: `${team.teamHex}22`,
                            border: `1px solid ${team.teamHex}45`,
                          }
                        : undefined
                    }
                  >
                    {!team.isDisqualified && idx === 0 && (
                      <Star className="absolute -top-2 -right-2 w-4 h-4 text-[#F5C451] fill-[#F5C451]" />
                    )}
                    {team.teamLogo ? (
                      <img
                        src={team.teamLogo}
                        alt={team.teamName}
                        className={`w-full h-full object-contain ${
                          team.isDisqualified ? 'opacity-50' : ''
                        }`}
                      />
                    ) : (
                      <Users className="w-6 h-6 text-slate-500" />
                    )}
                  </div>

                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs sm:text-sm font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-extrabold uppercase text-white group-hover:text-[#F5C451] transition-colors truncate">
                        {team.teamName}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          team.isDisqualified
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-[#101A33] text-slate-300'
                        }`}
                      >
                        {team.playerCount} / {minPlayers} Players
                      </span>

                      {team.overseasCount > 0 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">
                          {team.overseasCount} OS
                        </span>
                      )}

                      {team.isDisqualified && (
                        <span className="bg-red-500/15 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                          Under Min Squad
                        </span>
                      )}

                      {team.balanceTags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            tag.includes('!') || tag.includes('Lacks') || tag.includes('Thin')
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                              : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5 relative z-10 shrink-0">
                  <div className="hidden md:flex items-center gap-2.5 text-right">
                    <div className="bg-[#060B19]/70 border border-white/[0.06] px-3 py-1.5 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-400">
                        Best XI
                      </span>
                      <span className="font-mono text-sm font-bold text-white tabular-nums">
                        {team.playingXIRating}
                      </span>
                    </div>
                    <div className="bg-[#060B19]/70 border border-white/[0.06] px-3 py-1.5 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-400">
                        Balance
                      </span>
                      <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                        {team.balanceScore}
                      </span>
                    </div>
                    <div className="bg-[#060B19]/70 border border-white/[0.06] px-3 py-1.5 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-400">
                        Bench
                      </span>
                      <span className="font-mono text-sm font-bold text-blue-300 tabular-nums">
                        {team.benchScore}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`block text-[10px] font-semibold uppercase tracking-wider ${
                        team.isDisqualified ? 'text-red-400' : 'text-[#D4AF37]'
                      }`}
                    >
                      Score
                    </span>
                    <span
                      className={`font-mono text-2xl sm:text-3xl font-bold leading-none tabular-nums ${
                        team.isDisqualified ? 'text-red-500/60' : 'text-white'
                      }`}
                    >
                      {team.overallScore}
                    </span>
                  </div>

                  <div className="text-slate-400 group-hover:text-white transition-colors p-1">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-white/[0.06] bg-[#060B19]/60 px-4 py-4 sm:px-6 sm:py-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                        <span>Predicted Best Playing XI</span>
                      </h4>
                      <span className="text-xs text-slate-400 font-mono">
                        {team.playingXI.length} XI • {team.benchCount} Bench
                      </span>
                    </div>

                    {team.playingXI.length === 0 ? (
                      <p className="text-xs text-slate-500">No players drafted in this squad yet.</p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                        {team.playingXI.map((p, pIdx) => (
                          <div
                            key={p.id || pIdx}
                            className="bg-[#0B1224] border border-white/[0.07] rounded-xl p-3 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-[10px] font-medium text-slate-400 truncate">
                                  {p.role}
                                </span>
                                {p.type === 'Overseas' && (
                                  <span className="text-[9px] font-bold text-blue-300 bg-blue-500/15 px-1.5 rounded">
                                    OS
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-white truncate">{p.name}</p>
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/[0.06]">
                              <span className="text-[10px] text-slate-500">Rating</span>
                              <span className="font-mono text-xs font-bold text-[#F5C451]">
                                {p.rating}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SquadRating;
