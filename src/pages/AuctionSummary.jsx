import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuction } from '../contexts/AuctionContext';
import { useAuth } from '../contexts/AuthContext';
import { IPL_PLAYERS } from '../data/players';
import { TEAMS } from '../data/teams';
import { toPng } from 'html-to-image';
import { fetchAuction, fetchTeamsByAuction } from '../lib/db';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import {
  Trophy,
  Users,
  Home,
  ChevronDown,
  Share2,
  CheckCircle2,
  Zap,
  Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SquadRating from '../components/SquadRating';
import useRoomServer from '../hooks/useRoomServer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import {
  computeTeamSpent,
  countOverseas,
  formatCrores,
  isOverseasPlayer,
  toFiniteNumber,
} from '../lib/auctionDisplay';

const AuctionSummary = () => {
  const { id } = useParams();
  useDocumentTitle(
    `Auction Summary #${id || ''} | CrickAuction`,
    'Final squad rosters and auction summary.',
    true
  );
  const navigate = useNavigate();
  const { server, ready: serverReady } = useRoomServer(id);
  const { currentAuction, roomTeams, loading, joinAuction } = useAuction();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('squads');
  const [expandedTeam, setExpandedTeam] = useState(null);
  const [sharingTeamId, setSharingTeamId] = useState(null);
  const [copiedTeamId, setCopiedTeamId] = useState(null);
  const [squadViewMode, setSquadViewMode] = useState('grid');

  const [dbAuction, setDbAuction] = useState(null);
  const [dbTeams, setDbTeams] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(null);
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);

  const teamCardRefs = React.useRef({});

  const handleShareSquadImage = async (team, squad, manager) => {
    const cardEl = teamCardRefs.current[team.id];
    if (!cardEl) return;

    setSharingTeamId(team.id);

    try {
      const dataUrl = await toPng(cardEl, {
        cacheBust: false,
        pixelRatio: 2,
        skipFonts: true,
        imagePlaceholder:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const fileName = `${team.name.replace(/\s+/g, '_')}_Squad.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${team.name} Squad — IPL Mega Auction`,
          text: `Check out our IPL Mega Auction squad for ${team.name}! Managed by ${
            manager?.name || 'N/A'
          }.`,
          files: [file],
        });
        setSharingTeamId(null);
        return;
      }

      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();

      setCopiedTeamId(team.id);
      setTimeout(() => setCopiedTeamId(null), 3000);
    } catch (e) {
      console.error('Error generating squad image:', e);
    } finally {
      setSharingTeamId(null);
    }
  };

  useEffect(() => {
    if (!serverReady || !id || !user?.uid) return;
    const unsub = joinAuction(id, user.uid, server);
    return () => unsub();
  }, [id, user?.uid, joinAuction, server, serverReady]);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    if (currentAuction && roomTeams && roomTeams.length > 0) {
      setSummaryLoading(false);
    }

    const fetchSummaryFromPersistentStore = async () => {
      setSummaryLoading(true);
      setSummaryError(null);
      try {
        const aData = await fetchAuction(id);
        const tData = await fetchTeamsByAuction(id);

        if (aData && isMounted) {
          setDbAuction({
            id: aData.id,
            hostId: aData.host_id,
            hostName: aData.host_name,
            status: aData.status || 'completed',
            auctionType: aData.auction_type || 'mega',
            squadLimit: toFiniteNumber(aData.squad_limit, 25),
            overseasLimit: toFiniteNumber(aData.overseas_limit, 8),
            players: aData.players || [],
            settings: aData.settings || { budget: 120, bidTimer: 10 },
          });

          if (tData && tData.length > 0) {
            setDbTeams(
              tData.map((t) => ({
                id: t.id,
                auctionId: t.auction_id,
                userId: t.user_id,
                teamId: t.team_id,
                teamName: t.team_name,
                budgetRemaining: t.budget_remaining ?? null,
                spent: toFiniteNumber(t.spent, 0),
                squad: t.squad || [],
              }))
            );
          }
          setSummaryLoading(false);
          return;
        }

        const roomDoc = await getDoc(doc(db, 'auctions', id));
        if (roomDoc.exists() && isMounted) {
          setDbAuction({ id: roomDoc.id, ...roomDoc.data() });

          const tq = query(collection(db, 'teams'), where('auctionId', '==', id));
          const tSnap = await getDocs(tq);
          if (!tSnap.empty && isMounted) {
            setDbTeams(tSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        } else if (isMounted) {
          setSummaryError('Auction summary not found.');
        }
      } catch (err) {
        console.error('[summary] Failed to load auction summary', err);
        if (isMounted) {
          setSummaryError('Could not load the auction summary. Please try again.');
        }
      } finally {
        if (isMounted) setSummaryLoading(false);
      }
    };

    fetchSummaryFromPersistentStore();

    return () => {
      isMounted = false;
    };
  }, [id, summaryReloadKey]);

  const activeAuction = currentAuction || dbAuction;
  const activeTeams = roomTeams && roomTeams.length > 0 ? roomTeams : dbTeams;

  const allSoldPlayers = useMemo(() => {
    return activeTeams
      .flatMap((rt) =>
        (rt.squad || [])
          .map((s) => {
            const pid = typeof s === 'string' ? s : s.id;
            const bidVal = typeof s === 'string' ? null : s.bid ?? null;
            const teamInfo = TEAMS.find((t) => t.id === rt.teamId);
            const pInfo = IPL_PLAYERS.find((p) => p.id === pid);
            return {
              ...pInfo,
              id: pid,
              name: pInfo?.name || pid,
              bidVal,
              teamName: teamInfo?.name,
              teamId: rt.teamId,
              teamHex: teamInfo?.hex || '#D4AF37',
              teamColor: teamInfo?.color,
              teamTextColor: teamInfo?.textColor,
            };
          })
          .filter((p) => p && p.id)
      )
      .sort((a, b) => toFiniteNumber(b.bidVal, -1) - toFiniteNumber(a.bidVal, -1));
  }, [activeTeams]);

  const topPlayers = allSoldPlayers.slice(0, 5);

  if (!activeAuction && summaryError) {
    return (
      <div className="h-screen-safe bg-[#060B19] text-white flex flex-col items-center justify-center p-8 text-center font-sans">
        <h2 className="font-display text-2xl font-extrabold uppercase text-red-400 mb-2">
          Summary Unavailable
        </h2>
        <p className="text-xs text-slate-400 mb-6">{summaryError}</p>
        <button
          type="button"
          onClick={() => {
            setSummaryError(null);
            setSummaryReloadKey((key) => key + 1);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#060B19] text-xs font-bold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!serverReady || (loading && !activeAuction) || (!activeAuction && summaryLoading)) {
    return (
      <div className="h-screen-safe bg-[#060B19] text-white flex flex-col items-center justify-center p-8 text-center font-sans">
        <div className="w-10 h-10 border-2 border-[#D4AF37]/25 border-t-[#D4AF37] rounded-full animate-spin mb-4" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          Loading Summary...
        </h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] font-sans overflow-x-hidden">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Header */}
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/trophy-stage.jpg"
              alt="Championship Trophy"
              className="w-14 h-14 rounded-xl object-cover border border-[#D4AF37]/30 shrink-0 hidden sm:block"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                  Auction Complete
                </span>
                <span className="text-xs font-mono text-slate-400 bg-[#0B1224] border border-white/10 px-2 py-0.5 rounded-md">
                  #{id}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
                Final Squads &amp; Standings
              </h1>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="self-start sm:self-auto px-4 py-2.5 bg-[#0B1224] hover:bg-[#101A33] border border-white/10 rounded-xl text-slate-200 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Home size={15} /> Back to Home
          </button>
        </header>

        {/* Tab Bar */}
        <div className="mb-8">
          <div className="inline-flex bg-[#0B1224] p-1 rounded-xl border border-white/[0.08] gap-1 w-full sm:w-auto">
            {[
              { id: 'squads', label: 'Team Squads', icon: Users },
              { id: 'leaderboard', label: 'Top Signings', icon: Trophy },
              { id: 'fantasy', label: 'Squad Ratings', icon: Zap },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#D4AF37] text-[#060B19]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <tab.icon size={14} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'leaderboard' ? (
            <motion.section
              key="leaderboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                  Most Expensive Signings
                </h2>
                <p className="text-xs text-slate-400">Top 5 winning hammer bids of the auction</p>
              </div>

              <div className="space-y-3">
                {topPlayers.map((player, idx) => (
                  <div
                    key={player.id}
                    className="bg-[#0B1224] border border-white/[0.08] hover:border-[#D4AF37]/30 p-4 sm:p-5 rounded-2xl transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-2xl sm:text-3xl font-bold text-[#D4AF37]/60 shrink-0 w-9">
                        #{idx + 1}
                      </span>
                      <div className="w-14 h-14 bg-[#060B19] border border-white/10 rounded-xl overflow-hidden p-1 shrink-0">
                        <img
                          src={player.image}
                          alt={player.name}
                          loading="lazy"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              'https://api.dicebear.com/7.x/initials/svg?seed=' +
                              encodeURIComponent(player.name || 'Player');
                          }}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-white truncate">
                            {player.name}
                          </h3>
                          {isOverseasPlayer(player) && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300">
                              OS
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          <span className="font-bold text-white">{player.teamId}</span> •{' '}
                          {player.role} • {player.teamName}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-white/[0.06] flex sm:block items-center justify-between">
                      <span className="text-xs text-slate-400 sm:hidden">Winning Bid</span>
                      <div className="font-mono text-2xl font-bold text-[#F5C451] tabular-nums">
                        {player.bidVal == null ? '—' : `₹${formatCrores(player.bidVal)} Cr`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          ) : activeTab === 'fantasy' ? (
            <motion.section
              key="fantasy"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <SquadRating roomTeams={activeTeams} currentAuction={activeAuction} />
            </motion.section>
          ) : (
            <motion.section
              key="squads"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-3"
            >
              {TEAMS.map((t) => {
                const teamDoc = activeTeams.find((docItem) => docItem.teamId === t.id);
                const manager = activeAuction?.players?.find((p) => p.team === t.id);
                const isExpanded = expandedTeam === t.id;

                const squad = (teamDoc?.squad || [])
                  .map((s) => {
                    const pid = typeof s === 'string' ? s : s.id;
                    const bid = typeof s === 'string' ? null : s.bid ?? null;
                    const playerInfo = IPL_PLAYERS.find((p) => p.id === pid);
                    return { ...(playerInfo || {}), id: pid, name: playerInfo?.name || pid, bid };
                  })
                  .filter((p) => p && p.id);

                if (squad.length === 0) return null;

                const osCount = countOverseas(teamDoc?.squad, IPL_PLAYERS);
                const totalBudget = toFiniteNumber(activeAuction?.settings?.budget, 120);
                const totalSpent = computeTeamSpent({
                  budget: totalBudget,
                  budgetRemaining: teamDoc?.budgetRemaining,
                  spent: teamDoc?.spent,
                });

                return (
                  <div key={t.id} className="flex flex-col">
                    <button
                      onClick={() => setExpandedTeam(isExpanded ? null : t.id)}
                      className={`w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-4 sm:p-5 rounded-2xl bg-[#0B1224] border transition-all gap-4 cursor-pointer ${
                        isExpanded
                          ? 'border-[#D4AF37]/50 rounded-b-none'
                          : 'border-white/[0.08] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-12 h-12 rounded-xl p-1.5 flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${t.hex}22`,
                            border: `1px solid ${t.hex}45`,
                          }}
                        >
                          <img
                            src={t.logo}
                            alt={t.name}
                            loading="lazy"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-left min-w-0">
                          <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-white truncate">
                            {t.name}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">
                            Managed by {manager?.name || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/[0.06]">
                        <div className="flex items-center gap-6 text-left sm:text-right">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                              Players
                            </span>
                            <span className="font-mono text-sm sm:text-base font-bold text-white tabular-nums">
                              {squad.length}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                              Overseas
                            </span>
                            <span className="font-mono text-sm sm:text-base font-bold text-blue-300 tabular-nums">
                              {osCount}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                              Spent
                            </span>
                            <span className="font-mono text-sm sm:text-base font-bold text-[#F5C451] tabular-nums">
                              {totalSpent === null ? '—' : `₹${formatCrores(totalSpent, 1)}Cr`}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`w-9 h-9 rounded-xl bg-[#101A33] flex items-center justify-center transition-transform shrink-0 ${
                            isExpanded ? 'rotate-180 text-[#F5C451]' : 'text-slate-400'
                          }`}
                        >
                          <ChevronDown size={18} />
                        </div>
                      </div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            ref={(el) => (teamCardRefs.current[t.id] = el)}
                            className="bg-[#060B19] border-x border-b border-[#D4AF37]/30 rounded-b-2xl p-5 sm:p-7 space-y-6 relative"
                          >
                            <div className="flex justify-end">
                              <div className="bg-[#0B1224] border border-white/10 p-1 rounded-lg flex items-center gap-1">
                                <button
                                  onClick={() => setSquadViewMode('grid')}
                                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                    squadViewMode === 'grid'
                                      ? 'bg-[#D4AF37] text-[#060B19]'
                                      : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  List
                                </button>
                                <button
                                  onClick={() => setSquadViewMode('card')}
                                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                    squadViewMode === 'card'
                                      ? 'bg-[#D4AF37] text-[#060B19]'
                                      : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  Cards
                                </button>
                              </div>
                            </div>

                            {['Batsman', 'Wicket-Keeper', 'All-Rounder', 'Bowler'].map((role) => {
                              const rolePlayers = squad.filter((p) => p.role === role);
                              if (rolePlayers.length === 0) return null;

                              return (
                                <div key={role} className="space-y-3">
                                  <div className="flex items-center gap-3">
                                    <h4 className="text-xs font-bold text-[#F5C451] uppercase tracking-wider">
                                      {role}s
                                    </h4>
                                    <div className="flex-1 h-px bg-white/[0.08]" />
                                    <span className="text-xs text-slate-500 font-mono">
                                      {rolePlayers.length}
                                    </span>
                                  </div>

                                  <div
                                    className={`grid ${
                                      squadViewMode === 'card'
                                        ? 'grid-cols-1 sm:grid-cols-2 gap-4'
                                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'
                                    }`}
                                  >
                                    {rolePlayers.map((p) => (
                                      <div
                                        key={p.id}
                                        className={
                                          squadViewMode === 'card'
                                            ? 'bg-[#0B1224] border border-white/[0.08] p-4 rounded-xl flex flex-col justify-between gap-4'
                                            : 'bg-[#0B1224] border border-white/[0.07] p-3 rounded-xl flex items-center justify-between'
                                        }
                                      >
                                        {squadViewMode === 'card' ? (
                                          <>
                                            <div className="flex items-start justify-between gap-3">
                                              <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-14 h-14 bg-[#060B19] border border-white/10 rounded-xl p-1 shrink-0">
                                                  <img
                                                    src={p.image}
                                                    alt={p.name}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                      e.target.onerror = null;
                                                      e.target.src =
                                                        'https://api.dicebear.com/7.x/initials/svg?seed=' +
                                                        encodeURIComponent(p.name || 'Player');
                                                    }}
                                                    className="w-full h-full object-contain"
                                                  />
                                                </div>
                                                <div className="min-w-0">
                                                  <h5 className="text-sm font-bold text-white truncate">
                                                    {p.name}
                                                  </h5>
                                                  <span className="text-xs text-slate-400">
                                                    {p.type}
                                                  </span>
                                                </div>
                                              </div>
                                              <div className="text-right shrink-0">
                                                <span className="block text-[10px] text-slate-400">
                                                  Rating
                                                </span>
                                                <span className="font-mono text-lg font-bold text-[#F5C451]">
                                                  {p.rating || 15}
                                                </span>
                                              </div>
                                            </div>
                                            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                                              <span className="text-xs text-slate-400">
                                                Winning Bid
                                              </span>
                                              <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                                                {p.bid == null ? '—' : `₹${formatCrores(p.bid)} Cr`}
                                              </span>
                                            </div>
                                          </>
                                        ) : (
                                          <>
                                            <div className="flex items-center gap-3 min-w-0">
                                              <div className="w-10 h-10 bg-[#060B19] border border-white/10 rounded-lg p-1 shrink-0">
                                                <img
                                                  src={p.image}
                                                  alt={p.name}
                                                  loading="lazy"
                                                  onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src =
                                                      'https://api.dicebear.com/7.x/initials/svg?seed=' +
                                                      encodeURIComponent(p.name || 'Player');
                                                  }}
                                                  className="w-full h-full object-contain"
                                                />
                                              </div>
                                              <div className="min-w-0">
                                                <h5 className="text-xs font-bold text-white truncate">
                                                  {p.name}
                                                </h5>
                                                <span className="text-[10px] text-slate-400">
                                                  {p.type}
                                                </span>
                                              </div>
                                            </div>
                                            <div className="font-mono text-xs font-bold text-emerald-400 shrink-0 tabular-nums">
                                              {p.bid == null ? '—' : `₹${formatCrores(p.bid)} Cr`}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}

                            <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-4">
                              <span className="text-xs text-slate-500">
                                CrickAuction Official Summary
                              </span>
                              <button
                                onClick={() => handleShareSquadImage(t, squad, manager)}
                                disabled={sharingTeamId === t.id}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101A33] hover:bg-[#D4AF37] text-slate-200 hover:text-[#060B19] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {sharingTeamId === t.id ? (
                                  <>
                                    <Loader2 size={13} className="animate-spin" />
                                    <span>Generating...</span>
                                  </>
                                ) : copiedTeamId === t.id ? (
                                  <>
                                    <CheckCircle2 size={13} className="text-emerald-400" />
                                    <span>Downloaded</span>
                                  </>
                                ) : (
                                  <>
                                    <Share2 size={13} />
                                    <span>Export Squad Card</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AuctionSummary;
