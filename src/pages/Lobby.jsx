import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { formatAuthError } from '../utils/authErrors';
import { useAuction } from '../contexts/AuctionContext';
import {
  Loader2,
  Users,
  Crown,
  UserMinus,
  Home,
  ShieldAlert,
  ShieldCheck,
  Copy,
  MessageSquare,
  CheckCircle2,
  Check,
  Zap,
  Info,
  X,
  Eye,
  Share2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { TEAMS } from '../data/teams';
import { formatCrores, toFiniteNumber } from '../lib/auctionDisplay';
import TextChat from '../components/TextChat';
import RetentionDesk from '../components/auction/RetentionDesk';
import Footer from '../components/Footer';
import PageLoader from '../components/PageLoader';
import useRoomServer from '../hooks/useRoomServer';
import { withServerParam } from '../lib/auctionServers';
import useDocumentTitle from '../hooks/useDocumentTitle';

const MOBILE_QUERY = '(max-width: 767px)';

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = (event) => setIsMobile(event.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
};

const Lobby = () => {
  const { id } = useParams();
  useDocumentTitle(
    `Lobby ${id ? `#${id}` : ''} | CrickAuction`,
    'Live franchise team selection and auction hub.',
    true
  );
  const { server, ready: serverReady } = useRoomServer(id);
  const { user, loginWithGoogle, loginAsGuest, loading: authLoading } = useAuth();
  const {
    joinAuction,
    currentAuction,
    roomTeams = [],
    saveTeamRetentions,
    loading: auctionLoading,
    messages,
    kickPlayer,
    updatePlayerTeam,
    startAuction,
    joinRoomDb,
    removeBotTeam,
    fillEmptyTeamsWithBots,
  } = useAuction();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('players');
  const [copied, setCopied] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isSelectingTeam, setIsSelectingTeam] = useState(null);
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [banError, setBanError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [showBotInfo, setShowBotInfo] = useState(false);

  const [spectateMode, setSpectateMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('spectate') === 'true';
  });

  const isAdmin = currentAuction?.hostId === user?.uid;
  const isMegaOrMini =
    currentAuction?.auctionType === 'mega' ||
    currentAuction?.auctionType === 'mini' ||
    !currentAuction?.auctionType;
  const players = currentAuction?.players || [];

  const teamAssignments = players.reduce((acc, p) => {
    if (p.team) acc[p.team] = p.name;
    return acc;
  }, {});

  const currentUserPlayer = players.find((p) => p.id === user?.uid);
  const isJoined = players.some((p) => p.id === user?.uid);

  const chatMessages = useMemo(
    () => (messages || []).filter((m) => m.type === 'text' || m.type === 'gif' || !m.type),
    [messages]
  );

  const [unreadChat, setUnreadChat] = useState(0);
  const [windowFocused, setWindowFocused] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const chatReadRef = useRef(null);
  const chatInitRef = useRef(false);

  useEffect(() => {
    const onFocus = () => setWindowFocused(true);
    const onBlur = () => setWindowFocused(false);
    const onVisibility = () => setWindowFocused(document.visibilityState === 'visible');
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    chatInitRef.current = false;
    chatReadRef.current = id ? window.localStorage.getItem(`lobby_chat_read_${id}`) : null;
    setUnreadChat(0);
  }, [id]);

  useEffect(() => {
    const latest = chatMessages[chatMessages.length - 1];
    if (!latest) return;

    if (!chatInitRef.current && !chatReadRef.current) {
      chatInitRef.current = true;
      chatReadRef.current = latest.id;
      try {
        window.localStorage.setItem(`lobby_chat_read_${id}`, latest.id);
      } catch {
        /* storage disabled */
      }
      setUnreadChat(0);
      return;
    }
    chatInitRef.current = true;

    if (activeTab === 'chat' && windowFocused) {
      if (chatReadRef.current !== latest.id) {
        chatReadRef.current = latest.id;
        try {
          window.localStorage.setItem(`lobby_chat_read_${id}`, latest.id);
        } catch {
          /* storage disabled */
        }
      }
      setUnreadChat(0);
      return;
    }

    let count = 0;
    for (let i = chatMessages.length - 1; i >= 0; i--) {
      if (chatMessages[i].id === chatReadRef.current) break;
      if (chatMessages[i].userId !== user?.uid) count++;
    }
    setUnreadChat(count);
  }, [chatMessages, activeTab, windowFocused, id, user?.uid]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!serverReady || !id || !user?.uid) return;
    const unsub = joinAuction(id, user.uid, server);
    return () => unsub();
  }, [id, user?.uid, joinAuction, server, serverReady]);

  useEffect(() => {
    if (!serverReady) return;
    if (currentAuction?.status === 'active') {
      navigate(withServerParam(`/auction/${id}`, server), { replace: true });
    } else if (currentAuction?.status === 'completed') {
      navigate(withServerParam(`/summary/${id}`, server), { replace: true });
    }
  }, [currentAuction?.status, id, navigate, server, serverReady]);

  useEffect(() => {
    if (currentAuction && user) {
      const isUserBanned = currentAuction.bannedPlayers?.includes(user.uid);
      if (isUserBanned) {
        setBanError('You have been kicked from this room and cannot rejoin.');
      }
    }
  }, [currentAuction, user]);

  const isMobile = useIsMobile();
  const SETTLED = { opacity: 1, x: 0, y: 0, scale: 1 };
  const enterProps = (from, extra = {}) =>
    isMobile ? { initial: false, animate: SETTLED } : { initial: from, animate: SETTLED, ...extra };
  const exitProps = (exit) => (isMobile ? {} : { exit });

  if (currentAuction?.status === 'completed' || currentAuction?.status === 'active') return null;

  const handleStartAuction = async () => {
    if (isAdmin) {
      setIsStarting(true);
      setActionError(null);
      try {
        await startAuction(id);
        navigate(withServerParam(`/auction/${id}`, server));
      } catch (error) {
        console.error('[lobby] Failed to start auction', error);
        setActionError('Could not start the auction. Please try again.');
        setIsStarting(false);
      }
    }
  };

  const handleKickPlayer = async (playerObj) => {
    if (!isAdmin) return;
    try {
      await kickPlayer(id, playerObj);
    } catch (error) {
      console.error('[lobby] Failed to kick player', error);
      setActionError('Could not remove that manager. Please try again.');
    }
  };

  const handleTeamSelect = async (teamId) => {
    if (teamAssignments[teamId] && teamId !== currentUserPlayer?.team) return;
    setIsSelectingTeam(teamId);
    setActionError(null);
    try {
      if (!isJoined) {
        await joinRoomDb(
          id,
          user.uid,
          { name: user.displayName || 'Manager', team: teamId },
          server
        );
      } else {
        await updatePlayerTeam(id, user.uid, teamId);
      }
    } catch (e) {
      if (e?.message?.includes('kicked')) {
        setBanError(e.message);
      } else {
        console.error('[lobby] Failed to select team', e);
        setActionError('Could not join that team. Please try again.');
      }
    } finally {
      setIsSelectingTeam(null);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsUpdatingSettings(true);
    setActionError(null);
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error('[lobby] Google sign-in failed', error);
      setActionError(formatAuthError(error));
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const handleGuestSignIn = async (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setIsUpdatingSettings(true);
    setActionError(null);
    try {
      await loginAsGuest(guestName);
    } catch (error) {
      console.error('[lobby] Guest sign-in failed', error);
      setActionError('Could not join as a guest. Please try again.');
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const copyLink = () => {
    const link = `${window.location.origin}${withServerParam(`/lobby/${id}`, server)}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const text = `Join my IPL Auction room! Code: ${id}\n${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (banError) {
    return (
      <div className="min-h-screen bg-[#060B19] flex items-center justify-center p-6 font-sans text-white">
        <div className="max-w-md w-full bg-[#0B1224] border border-white/10 p-8 rounded-2xl text-center shadow-2xl">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/25 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldAlert size={32} className="text-red-400" />
          </div>
          <h1 className="font-display text-3xl font-extrabold uppercase mb-2">Removed From Room</h1>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-8">{banError}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home size={16} /> Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return <PageLoader />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060B19] flex flex-col items-center justify-center py-12 px-4 font-sans text-white">
        <motion.div
          {...enterProps({ opacity: 0, y: 16 })}
          className="w-full max-w-md bg-[#0B1224] border border-white/10 rounded-2xl p-7 shadow-2xl text-center"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
            Room #{id}
          </span>
          <h2 className="font-display text-3xl font-extrabold uppercase mt-1 mb-2">
            Join Auction Lobby
          </h2>
          <p className="text-xs text-slate-400 mb-7">
            Sign in with Google or choose a temporary manager name to enter.
          </p>

          {!isGuestMode ? (
            <div className="space-y-3">
              <button
                onClick={handleGoogleSignIn}
                disabled={isUpdatingSettings}
                className="w-full h-12 bg-white text-[#060B19] rounded-xl flex items-center justify-center gap-2.5 hover:bg-slate-100 transition-all font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {isUpdatingSettings ? (
                  <Loader2 size={16} className="animate-spin text-[#060B19]" />
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="16" height="16">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.83z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>

              <div className="relative py-2 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/[0.07]" />
                </div>
                <span className="relative bg-[#0B1224] px-3 text-[11px] text-slate-500">or</span>
              </div>

              <button
                onClick={() => setIsGuestMode(true)}
                className="w-full h-12 bg-[#101A33] border border-white/10 rounded-xl flex items-center justify-center gap-2 text-slate-200 hover:text-white hover:border-white/25 transition-all font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                <Users size={16} /> Continue as Guest
              </button>
            </div>
          ) : (
            <form onSubmit={handleGuestSignIn} className="space-y-4 text-left">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Manager Name
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Captain Kohli"
                  className="w-full bg-[#060B19] border border-white/15 rounded-xl px-4 py-3 text-white text-sm font-semibold placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingSettings || !guestName.trim()}
                className="w-full h-12 bg-[#D4AF37] hover:bg-[#F5C451] rounded-xl flex items-center justify-center gap-2 text-[#060B19] font-bold uppercase tracking-wider text-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {isUpdatingSettings ? <Loader2 size={16} className="animate-spin" /> : 'Enter Lobby'}
              </button>

              <button
                type="button"
                onClick={() => setIsGuestMode(false)}
                className="w-full text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                ← Use Google Account instead
              </button>
            </form>
          )}
        </motion.div>

        <button
          onClick={() => navigate('/')}
          className="mt-6 text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Home size={14} /> Back to Home
        </button>
      </div>
    );
  }

  if (!serverReady || auctionLoading) {
    return <PageLoader />;
  }

  if (!currentAuction) {
    return (
      <div className="min-h-screen bg-[#060B19] flex items-center justify-center p-6 text-white font-sans">
        <div className="max-w-md w-full bg-[#0B1224] border border-white/10 p-8 rounded-2xl text-center shadow-2xl">
          <div className="w-16 h-16 bg-[#D4AF37]/10 border border-[#D4AF37]/25 rounded-2xl flex items-center justify-center mx-auto mb-5 text-[#F5C451]">
            <ShieldAlert size={32} />
          </div>
          <h2 className="font-display text-2xl font-extrabold uppercase mb-2">Room Not Found</h2>
          <p className="text-slate-400 text-xs sm:text-sm mb-7 leading-relaxed">
            Room <span className="text-[#F5C451] font-mono font-bold">{id}</span> does not exist, has expired, or was closed by the host.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold uppercase tracking-wider text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home size={15} /> Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!spectateMode && (!isJoined || !currentUserPlayer?.team)) {
    return (
      <div className="min-h-screen bg-[#060B19] flex flex-col items-center py-12 px-4 font-sans text-white">
        <motion.div
          {...enterProps({ opacity: 0, y: 14 })}
          className="w-full max-w-4xl"
        >
          <div className="text-center mb-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Room #{id}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase mt-1 mb-2">
              Select Your Franchise
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm">
              Choose an available IPL franchise to enter the auction lobby
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {TEAMS.map((team) => {
              const isTaken = teamAssignments[team.id];
              return (
                <button
                  key={team.id}
                  onClick={() => !isTaken && handleTeamSelect(team.id)}
                  disabled={!!isTaken}
                  className={`p-5 rounded-2xl border transition-all flex flex-col items-center gap-3 ${
                    isTaken
                      ? 'bg-[#0B1224]/40 border-white/[0.04] opacity-35 grayscale cursor-not-allowed'
                      : 'bg-[#0B1224] border-white/[0.08] hover:border-[#D4AF37]/50 hover:bg-[#101A33] cursor-pointer active:scale-[0.98]'
                  }`}
                >
                  <div
                    className="w-16 h-16 rounded-xl p-2 flex items-center justify-center"
                    style={{
                      backgroundColor: `${team.hex}20`,
                      border: `1px solid ${team.hex}40`,
                    }}
                  >
                    {isSelectingTeam === team.id ? (
                      <Loader2 className="animate-spin text-[#F5C451]" />
                    ) : (
                      <img
                        src={team.logo}
                        alt={team.name}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">{team.id}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[110px]">
                      {isTaken ? isTaken.split(' ')[0] : 'Available'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
            <button
              onClick={() => setSpectateMode(true)}
              className="px-5 py-2.5 bg-[#101A33] hover:bg-[#162344] border border-white/10 text-blue-300 font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Eye size={15} /> Spectate Room
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              ← Exit
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060B19] flex flex-col font-sans text-white">
      {actionError && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold shadow-2xl"
        >
          {actionError}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#060B19]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-[#0B1224] hover:bg-[#101A33] border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Exit Lobby"
            >
              <Home size={16} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm sm:text-base font-bold text-white">
                  #{id}
                </span>
                {spectateMode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-500/15 border border-blue-500/30 rounded-full text-blue-300 text-[10px] font-semibold">
                    <Eye size={10} /> Spectating
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 block truncate">
                {players.length} Managers Joined
              </span>
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => fillEmptyTeamsWithBots(id)}
                className="px-3.5 py-2 rounded-xl bg-[#0B1224] hover:bg-[#101A33] border border-white/10 hover:border-[#D4AF37]/40 text-xs font-semibold text-[#F5C451] transition-all flex items-center gap-1.5 cursor-pointer"
                title="Add AI Bots to unassigned franchises"
              >
                <Zap size={14} />
                <span>Fill Bots</span>
              </button>
              <button
                onClick={handleStartAuction}
                disabled={isStarting}
                className="px-4 sm:px-6 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider disabled:opacity-50 transition-all cursor-pointer flex items-center gap-1.5"
              >
                {isStarting && <Loader2 size={14} className="animate-spin" />}
                <span>{isStarting ? 'Starting...' : 'Start Auction'}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B1224] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] overflow-hidden shadow-2xl">
          {/* Left Management Column */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-6">
            {/* Rules Grid */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Room Rules
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <span className="text-[10px] text-slate-400 block">Format</span>
                  <span className="text-xs font-bold text-white">
                    {currentAuction?.auctionType === 'sprint5'
                      ? '5-Team Sprint'
                      : currentAuction?.auctionType === 'sprint8'
                      ? '8-Team Sprint'
                      : currentAuction?.auctionType === 'mini'
                      ? 'Mini Auction'
                      : 'Mega Auction'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <span className="text-[10px] text-slate-400 block">Purse</span>
                  <span className="text-xs font-mono font-bold text-[#F5C451] tabular-nums">
                    ₹{formatCrores(toFiniteNumber(currentAuction?.settings?.budget, 120), 1)} Cr
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <span className="text-[10px] text-slate-400 block">Squad Limit</span>
                  <span className="text-xs font-mono font-bold text-white tabular-nums">
                    {toFiniteNumber(currentAuction?.squadLimit, 25)} Players
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <span className="text-[10px] text-slate-400 block">Overseas Max</span>
                  <span className="text-xs font-mono font-bold text-blue-300 tabular-nums">
                    {toFiniteNumber(currentAuction?.overseasLimit, 8)} Players
                  </span>
                </div>
              </div>
            </div>

            {/* Franchise Picker */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Claim Franchise
                </h3>
                {currentUserPlayer?.team && (
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                    {currentUserPlayer.team} Locked
                  </span>
                )}
              </div>

              <div className="grid grid-cols-5 gap-2">
                {TEAMS.map((team) => {
                  const isTaken = teamAssignments[team.id];
                  const isMine = currentUserPlayer?.team === team.id;

                  return (
                    <button
                      key={team.id}
                      onClick={() => handleTeamSelect(team.id)}
                      disabled={!!isTaken && !isMine}
                      className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all border ${
                        isMine
                          ? 'bg-[#101A33] border-[#D4AF37] cursor-pointer'
                          : isTaken
                          ? 'bg-[#060B19]/40 border-transparent opacity-30 grayscale cursor-not-allowed'
                          : 'bg-[#060B19]/60 border-white/[0.06] hover:border-white/25 cursor-pointer'
                      }`}
                    >
                      {isMine && (
                        <span className="absolute top-1.5 right-1.5 text-[#F5C451]">
                          <Check size={10} strokeWidth={3} />
                        </span>
                      )}
                      <div className="w-8 h-8 rounded-lg bg-white/5 p-1 flex items-center justify-center mb-1">
                        {isSelectingTeam === team.id ? (
                          <Loader2 size={14} className="animate-spin text-[#F5C451]" />
                        ) : (
                          <img
                            src={team.logo}
                            alt={team.name}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-slate-200 truncate w-full text-center">
                        {isTaken ? isTaken.split(' ')[0] : team.id}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isMegaOrMini && (
                <button
                  type="button"
                  onClick={() => setActiveTab('retentions')}
                  className={`w-full mt-3 py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    activeTab === 'retentions'
                      ? 'bg-[#D4AF37] text-[#060B19] border-[#D4AF37]'
                      : 'bg-[#101A33] hover:bg-[#162344] border-white/10 text-[#F5C451]'
                  }`}
                >
                  <ShieldCheck size={15} />
                  <span>
                    {currentAuction?.auctionType === 'mini'
                      ? 'Open Release Desk'
                      : 'Open Retention Desk'}
                  </span>
                </button>
              )}
            </div>

            {/* Invite Bar */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Invite Friends
              </h3>
              <div className="flex gap-2">
                <div className="flex-1 bg-[#060B19] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-400 font-mono truncate flex items-center">
                  {window.location.href}
                </div>
                <button
                  onClick={copyLink}
                  className="p-2.5 bg-[#101A33] hover:bg-white/10 rounded-xl transition-colors border border-white/10 cursor-pointer"
                  title="Copy invite link"
                >
                  {copied ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : (
                    <Copy size={16} className="text-slate-300" />
                  )}
                </button>
                <button
                  onClick={shareWhatsApp}
                  className="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl transition-colors border border-emerald-500/25 text-emerald-400 cursor-pointer"
                  title="Share on WhatsApp"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>

            {/* AI Bots Info Trigger */}
            <button
              onClick={() => setShowBotInfo(true)}
              className="w-full flex items-center justify-between p-3.5 bg-[#060B19]/60 hover:bg-[#101A33] border border-white/[0.07] hover:border-[#D4AF37]/30 rounded-xl transition-all cursor-pointer text-left"
            >
              <div>
                <h4 className="text-xs font-bold text-white">About AI Bidding Bots</h4>
                <p className="text-[11px] text-slate-400">How automated franchise managers bid</p>
              </div>
              <Info size={16} className="text-[#D4AF37]" />
            </button>
          </div>

          {/* Right Engagement Column */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col">
            <div className="flex bg-[#060B19]/80 p-1 gap-1 rounded-xl mb-5 border border-white/[0.07]">
              {[
                { id: 'players', icon: Users, label: `Managers (${players.length})` },
                ...(isMegaOrMini
                  ? [
                      {
                        id: 'retentions',
                        icon: ShieldCheck,
                        label:
                          currentAuction?.auctionType === 'mini'
                            ? 'Release Desk'
                            : 'Retention Desk',
                      },
                    ]
                  : []),
                { id: 'chat', icon: MessageSquare, label: 'Chat' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2.5 flex items-center justify-center gap-2 transition-all rounded-lg text-xs font-bold cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#D4AF37] text-[#060B19]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="relative flex items-center">
                    <tab.icon size={14} />
                    {tab.id === 'chat' && unreadChat > 0 && (
                      <span className="ml-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                        {unreadChat > 9 ? '9+' : unreadChat}
                      </span>
                    )}
                  </span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[520px] custom-scrollbar pr-1">
              <AnimatePresence mode="wait">
                {activeTab === 'players' && (
                  <motion.div
                    key="p-list"
                    {...enterProps({ opacity: 0, y: 8 })}
                    {...exitProps({ opacity: 0, y: -8 })}
                    className="space-y-2.5"
                  >
                    {players.map((player, idx) => {
                      const playerTeam = TEAMS.find((t) => t.id === player.team);
                      const isBot = player.isBot || player.id.startsWith('bot_');
                      return (
                        <div
                          key={`${player.id}-${idx}`}
                          className="flex items-center justify-between gap-3 bg-[#060B19]/60 border border-white/[0.06] hover:border-white/15 p-3.5 rounded-xl transition-all group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 shrink-0 rounded-lg border border-white/10 flex items-center justify-center bg-[#101A33] p-1.5">
                              {playerTeam ? (
                                <img
                                  src={playerTeam.logo}
                                  alt={playerTeam.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <span className="text-slate-500 text-xs">?</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="font-bold text-xs sm:text-sm text-white truncate">
                                  {player.name}
                                </p>
                                {player.isHost && (
                                  <Crown size={13} className="text-[#F5C451] shrink-0" />
                                )}
                                {isBot && (
                                  <span className="text-[10px] font-semibold bg-[#D4AF37]/15 text-[#F5C451] px-1.5 py-0.5 rounded border border-[#D4AF37]/25">
                                    AI Bot
                                  </span>
                                )}
                                {player.id === user?.uid && (
                                  <span className="text-[10px] font-semibold bg-white/10 px-1.5 py-0.5 rounded text-slate-300">
                                    You
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">
                                {playerTeam?.name || 'Selecting Franchise...'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${
                                isBot || player.isOnline ? 'text-emerald-400' : 'text-slate-500'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isBot || player.isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                                }`}
                              />
                              {isBot ? 'Ready' : player.isOnline ? 'Online' : 'Offline'}
                            </span>

                            {isAdmin && isBot && (
                              <button
                                onClick={() => removeBotTeam(id, player.id)}
                                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                                title="Remove AI Bot"
                              >
                                <UserMinus size={15} />
                              </button>
                            )}
                            {isAdmin && !player.isHost && !isBot && (
                              <button
                                onClick={() => handleKickPlayer(player)}
                                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                                title="Remove manager"
                              >
                                <UserMinus size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {activeTab === 'retentions' && isMegaOrMini && (
                  <motion.div
                    key="retentions"
                    {...enterProps({ opacity: 0, y: 8 })}
                    {...exitProps({ opacity: 0, y: -8 })}
                  >
                    <RetentionDesk
                      roomId={id}
                      currentAuction={currentAuction}
                      currentUserPlayer={currentUserPlayer}
                      roomTeams={roomTeams}
                      saveTeamRetentions={saveTeamRetentions}
                      isAdmin={isAdmin}
                    />
                  </motion.div>
                )}

                {activeTab === 'chat' && (
                  <motion.div
                    key="chat"
                    {...enterProps({ opacity: 0, y: 8 })}
                    {...exitProps({ opacity: 0, y: -8 })}
                    className="h-[420px]"
                  >
                    <TextChat roomId={id} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* AI Bots Info Modal */}
      <AnimatePresence>
        {showBotInfo && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              {...enterProps({ opacity: 0 })}
              {...exitProps({ opacity: 0 })}
              onClick={() => setShowBotInfo(false)}
              className="fixed inset-0 bg-[#060B19]/85 backdrop-blur-md"
            />

            <motion.div
              {...enterProps({ opacity: 0, scale: 0.96, y: 12 })}
              {...exitProps({ opacity: 0, scale: 0.96, y: 12 })}
              className="relative w-full max-w-lg max-h-[85vh] bg-[#0B1224] border border-white/10 rounded-2xl p-6 shadow-2xl z-10 flex flex-col overflow-hidden"
            >
              <button
                onClick={() => setShowBotInfo(false)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>

              <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                AI Bidding Managers
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 mb-5">
                Autonomous franchise strategies & purse protection
              </p>

              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
                <div className="p-3.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <h4 className="text-xs font-bold text-white mb-1">Smart Valuation Engine</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Bots evaluate base price, player tier, role needs, and franchise tendencies.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <h4 className="text-xs font-bold text-white mb-1">Purse & Slot Protection</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Bots dynamically reserve ₹0.40 Cr per required unfilled slot so they can complete their squad.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#060B19]/70 border border-white/[0.06]">
                  <h4 className="text-xs font-bold text-white mb-1">Roster Quota Enforcement</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Overseas limits and role balance are automatically respected.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default Lobby;
