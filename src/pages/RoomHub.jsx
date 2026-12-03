import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuction } from "../contexts/AuctionContext";
import { useUserSettings } from "../contexts/UserSettingsContext";
import { useGuidedTour } from "../contexts/GuidedTourContext";
import { TOUR_MODES } from "../lib/guidedTourSteps";
import {
  getActiveServer,
  getRtdb,
  getAvailableServers,
  goOfflineServer,
  isServerAvailable,
} from "../lib/firebase";
import {
  fetchPublicLobbies as getPublicLobbies,
  fetchTeamsByUser,
  fetchAuctions,
  deleteTeam,
  deleteAuction,
} from "../lib/db";
import { generateRoomCode, normalizeRoomCode, isHotspotRoomCode } from "../lib/roomCodes";
import { formatAuthError } from "../utils/authErrors";
import { ref, remove } from "firebase/database";
import {
  getAuctionServer,
  getPreferredServer,
  getServerFromSearch,
  setPreferredServer,
  withServerParam,
} from "../lib/auctionServers";
import { IPL_PLAYERS } from "../data/players";
import { TEAMS } from "../data/teams";
import {
  Loader2,
  Users,
  ChevronRight,
  ChevronDown,
  Radio,
  Globe,
  History,
  Trash2,
  RefreshCw,
  ArrowRight,
  PlusCircle,
  Hash,
  LogIn,
  LogOut,
  Search,
  Compass,
} from "lucide-react";
import Navbar from "../components/Navbar";
import ConfirmDialog from "../components/ConfirmDialog";
import LocalPlayRoadmap from "../components/LocalPlayRoadmap";
import Footer from "../components/Footer";
import ServerSwitcher from "../components/ServerSwitcher";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { buildBreadcrumbSchema, buildCanonicalUrl } from "../lib/seo";
import {
  computeTeamSpent,
  formatCrores,
  toFiniteNumber,
} from "../lib/auctionDisplay";

const ROOM_HUB_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      url: buildCanonicalUrl("/rooms"),
      name: "Auction Room Hub | Create, Join & Host IPL 2026 Auctions",
      inLanguage: "en",
    },
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Auction Room Hub", path: "/rooms" },
    ]),
  ],
};

export default function RoomHub({ initialTab }) {
  useDocumentTitle(
    "Auction Room Hub | Create, Join & Host IPL 2026 Auctions",
    "Create or join real-time multiplayer IPL Mega Auction rooms. Play online or offline over local hotspot, manage franchises, and bid on elite players.",
    false,
    { canonicalPath: "/rooms", schema: ROOM_HUB_SCHEMA },
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loginWithGoogle, loginAsGuest, logout } = useAuth();
  const { createRoom, joinRoomDb } = useAuction();
  const { settings } = useUserSettings();
  const { startTour } = useGuidedTour();

  const resolveTabFromParams = useCallback(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "join") return "join";
    if (tabParam === "lobbies" || tabParam === "public") return "lobbies";
    if (tabParam === "history") return "history";
    if (tabParam === "new") return "new";
    if (initialTab) return initialTab;
    return "new";
  }, [searchParams, initialTab]);

  const [activeTab, setActiveTab] = useState(resolveTabFromParams);

  useEffect(() => {
    setActiveTab(resolveTabFromParams());
  }, [resolveTabFromParams]);

  const [selectedTeam, setSelectedTeam] = useState(() => settings.defaultTeam || "MI");
  const [hostingType, setHostingType] = useState(() => {
    const mode = searchParams.get("mode");
    if (mode === "hotspot") return "hotspot";
    if (mode === "cloud") return "cloud";
    return settings.defaultHostingType || "cloud";
  });
  const [auctionType, setAuctionType] = useState(() => settings.defaultAuctionType || "mega");
  const [isPublicRoom, setIsPublicRoom] = useState(() =>
    typeof settings.defaultIsPublic === "boolean" ? settings.defaultIsPublic : true
  );
  const [roomCode, setRoomCode] = useState(() => searchParams.get("code") || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isGuestMode, setIsGuestMode] = useState(false);

  const availableServers = useMemo(() => getAvailableServers(), []);
  const [selectedServer, setSelectedServer] = useState(() => {
    const hinted = getServerFromSearch(window.location.search);
    if (hinted && isServerAvailable(hinted)) return hinted;
    const preferred = getPreferredServer();
    if (isServerAvailable(preferred)) return preferred;
    return availableServers[0]?.id || "primary";
  });

  const handleServerChange = (server) => {
    setSelectedServer(server);
    setPreferredServer(server);
    const url = new URL(window.location.href);
    url.searchParams.set("server", server);
    window.history.replaceState({}, "", url.toString());
  };

  // Public lobbies
  const [publicRooms, setPublicRooms] = useState([]);
  const [lobbiesLoading, setLobbiesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const publicLobbiesCacheRef = useRef({ data: null, timestamp: 0 });

  const fetchPublicLobbies = async (force = false) => {
    const now = Date.now();
    if (!force && publicLobbiesCacheRef.current.data && now - publicLobbiesCacheRef.current.timestamp < 30000) {
      setPublicRooms(publicLobbiesCacheRef.current.data);
      return;
    }
    setLobbiesLoading(true);
    try {
      const rows = await getPublicLobbies();
      if (rows && rows.length > 0) {
        const list = rows.map((r) => {
          const players = r.players || [];
          const uniquePlayers = [];
          const seenIds = new Set();
          players.forEach((p) => {
            const pid = p?.id || p?.userId;
            if (pid && !seenIds.has(pid)) {
              seenIds.add(pid);
              uniquePlayers.push(p);
            }
          });
          const host = uniquePlayers.find((p) => p.isHost) || uniquePlayers[0];
          return {
            roomId: r.id,
            server: getAuctionServer(r),
            hostName: r.host_name || host?.name || "Manager",
            status: r.status,
            auctionType: r.auction_type || "mega",
            players: uniquePlayers,
            squadLimit: toFiniteNumber(r.squad_limit, 25),
            settings: r.settings || {},
          };
        });
        publicLobbiesCacheRef.current = { data: list, timestamp: Date.now() };
        setPublicRooms(list);
      } else {
        setPublicRooms([]);
      }
    } catch {
      setPublicRooms([]);
    } finally {
      setLobbiesLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicLobbies();
  }, []);

  // History
  const [historyData, setHistoryData] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [expandedSession, setExpandedSession] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const historyRequestRef = useRef(false);
  const historyCacheRef = useRef(new Map());

  const fetchHistory = useCallback(async (force = false) => {
    const userId = user?.uid;
    if (!userId) {
      setHistoryData([]);
      return;
    }
    const cached = historyCacheRef.current.get(userId);
    if (!force && cached && Date.now() - cached.timestamp < 45000) {
      setHistoryData(cached.data);
      return;
    }
    if (historyRequestRef.current) return;
    historyRequestRef.current = true;
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const userTeams = await fetchTeamsByUser(userId);
      if (!userTeams || userTeams.length === 0) {
        setHistoryData([]);
        historyCacheRef.current.set(userId, { data: [], timestamp: Date.now() });
        return;
      }
      const auctionIds = [...new Set(userTeams.map((t) => t.auction_id))].filter(Boolean);
      const auctions = await fetchAuctions(auctionIds);
      const auctionMap = {};
      (auctions || []).forEach((a) => {
        auctionMap[a.id] = a;
      });

      const sessions = userTeams.map((teamData) => {
        const auctionData = auctionMap[teamData.auction_id];
        const totalBudget = toFiniteNumber(auctionData?.settings?.budget, 120);
        const spent = computeTeamSpent({
          budget: totalBudget,
          budgetRemaining: teamData.budget_remaining,
          spent: teamData.spent,
        });

        return {
          id: teamData.id,
          roomId: teamData.auction_id,
          server: getAuctionServer(auctionData),
          teamId: teamData.team_id,
          teamName: teamData.team_name,
          mode: auctionData?.auction_type || "mega",
          status: auctionData?.status || "waiting",
          budgetRemaining: teamData.budget_remaining ?? null,
          spent,
          overseasLimit: toFiniteNumber(auctionData?.overseas_limit, 8),
          squadLimit: toFiniteNumber(auctionData?.squad_limit, 25),
          squad: (teamData.squad || [])
            .map((s) => {
              const pid = typeof s === "string" ? s : s.id;
              const bid = typeof s === "string" ? null : (s.bid ?? null);
              const playerInfo = IPL_PLAYERS.find((p) => p.id === pid);
              return {
                id: pid,
                name: playerInfo?.name || pid,
                role: playerInfo?.role || "Player",
                image: playerInfo?.image || "",
                country: playerInfo?.country,
                type: playerInfo?.type,
                bid,
              };
            })
            .filter((p) => p.id),
          date: teamData.created_at
            ? new Date(teamData.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "Recent Session",
        };
      });
      setHistoryData(sessions);
      historyCacheRef.current.set(userId, { data: sessions, timestamp: Date.now() });
    } catch (err) {
      console.error("[history] Failed to load history", err);
      setHistoryError("Could not load your auction history.");
    } finally {
      historyRequestRef.current = false;
      setHistoryLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (user?.uid) fetchHistory();
  }, [user?.uid, fetchHistory]);

  const filteredPublicRooms = useMemo(() => {
    return publicRooms.filter((room) => {
      const matchesServer = room.server === selectedServer;
      const matchesSearch =
        room.roomId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.hostName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesServer && matchesSearch;
    });
  }, [publicRooms, selectedServer, searchQuery]);

  const serverRoomCount = useMemo(
    () => publicRooms.filter((room) => room.server === selectedServer).length,
    [publicRooms, selectedServer]
  );

  const handleDeleteHistory = async () => {
    const session = sessionToDelete;
    if (!session) return;
    const roomId = session.roomId;
    const teamDocId = session.id;

    setHistoryData((prev) => prev.filter((item) => item.id !== teamDocId));
    setPublicRooms((prev) => prev.filter((room) => room.roomId !== roomId));
    if (expandedSession === teamDocId) setExpandedSession(null);
    setSessionToDelete(null);

    try {
      await deleteTeam(teamDocId);
      await deleteAuction(roomId);
    } catch (err) {
      console.error("[history] Delete failed", err);
      setHistoryData((prev) =>
        prev.some((item) => item.id === teamDocId) ? prev : [session, ...prev]
      );
      setError("Could not delete this room. Please try again.");
      setTimeout(() => setError(""), 3000);
      return;
    }

    if (isServerAvailable(session.server)) {
      try {
        await remove(ref(getRtdb(session.server), `auctions/${roomId}`));
      } catch {
        // non-fatal
      } finally {
        goOfflineServer(session.server);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError("");
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(formatAuthError(err));
      setTimeout(() => setError(""), 6000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestSignIn = async (e) => {
    e?.preventDefault();
    if (!guestName.trim()) {
      setError("Please enter a manager name");
      return;
    }
    setIsSubmitting(true);
    try {
      await loginAsGuest(guestName.trim());
      setIsSubmitting(false);
    } catch {
      setError("Guest login failed. Please try again.");
      setTimeout(() => setError(""), 3000);
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please sign in with Google or continue as a Guest first.");
      return;
    }
    setIsSubmitting(true);
    setError("");

    try {
      const displayName = user.displayName || "Manager";

      if (activeTab === "new") {
        if (hostingType === "hotspot") {
          const localRoomId = `HOTSPOT-${generateRoomCode(4)}`;
          try {
            await createRoom(
              localRoomId,
              user.uid,
              { name: displayName, team: selectedTeam },
              auctionType,
              false,
              "local"
            );
          } catch {
            // non-fatal
          }
          setIsSubmitting(false);
          navigate(`/lobby/${localRoomId}?local=true&server=local`);
          return;
        }

        const newRoomId = generateRoomCode(6);
        const resolvedServer = await createRoom(
          newRoomId,
          user.uid,
          { name: displayName, team: selectedTeam },
          auctionType,
          isPublicRoom,
          selectedServer
        );
        const actualServer = resolvedServer || selectedServer;
        setSelectedServer(actualServer);
        navigate(withServerParam(`/lobby/${newRoomId}`, actualServer));
      } else if (activeTab === "join") {
        if (!roomCode) {
          setIsSubmitting(false);
          return;
        }
        const code = normalizeRoomCode(roomCode);
        if (isHotspotRoomCode(code) || selectedServer === "local") {
          setIsSubmitting(false);
          navigate(`/lobby/${code}?local=true&server=local`);
          return;
        }
        const resolvedServer = await joinRoomDb(code, user.uid, {
          name: displayName,
          team: "",
        });
        const actualServer = resolvedServer || selectedServer;
        setSelectedServer(actualServer);
        navigate(withServerParam(`/lobby/${code}`, actualServer));
      }
    } catch (err) {
      goOfflineServer(getActiveServer());
      setError(err.message || "Failed to create or join room. Please try again.");
      setTimeout(() => setError(""), 4000);
      setIsSubmitting(false);
    }
  };

  const activeFranchise = TEAMS.find((t) => t.id === selectedTeam);

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] flex flex-col font-sans">
      <Navbar
        rightSlot={
          <div className="flex items-center gap-2">
            {availableServers.length > 1 && (
              <ServerSwitcher
                servers={availableServers}
                value={selectedServer}
                onChange={handleServerChange}
              />
            )}
            {user && (
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B1224] px-3 py-1.5">
                <span className="text-xs font-semibold text-slate-200 max-w-[110px] truncate">
                  {user.displayName || "Manager"}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-slate-400 hover:text-[#F5C451] transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut size={14} />
                </button>
              </div>
            )}
          </div>
        }
      />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
        {/* Page Heading */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                Command Center
              </span>
              <button
                type="button"
                onClick={() =>
                  startTour(
                    activeTab === "join" || activeTab === "lobbies"
                      ? TOUR_MODES.JOIN
                      : TOUR_MODES.CREATE
                  )
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5C451] transition-colors cursor-pointer"
                title="Launch interactive guided tour"
              >
                <Compass size={11} />
                <span>
                  {activeTab === "join" || activeTab === "lobbies"
                    ? "Join Tour"
                    : "Create Tour"}
                </span>
              </button>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white mt-0.5">
              Auction Room Hub
            </h1>
          </div>

          {/* Segmented Tab Navigation */}
          <div className="inline-flex items-center gap-1 rounded-xl ipl-glass-subtle p-1 overflow-x-auto">
            {[
              { id: "new", label: "Create", icon: PlusCircle },
              { id: "join", label: "Join", icon: Hash },
              { id: "lobbies", label: "Public", icon: Users, count: serverRoomCount },
              ...(user ? [{ id: "history", label: "History", icon: History }] : []),
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchParams({ tab: tab.id });
                  }}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#D4AF37] text-[#060B19]"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                        active ? "bg-[#060B19]/15 text-[#060B19]" : "bg-white/10 text-white"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl ipl-glass p-5 sm:p-7 shadow-2xl">
          {/* Sign-in Prompt */}
          {!user && (
            <div
              data-tour="roomhub-auth"
              className="mb-6 p-4 rounded-xl bg-[#101A33]/70 border border-[#D4AF37]/25 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5C451] shrink-0">
                  <LogIn size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Sign in to Host or Join
                  </h4>
                  <p className="text-xs text-slate-400">
                    Use Google to save your auction history, or enter instantly as a Guest.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white text-[#060B19] hover:bg-slate-100 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Google</span>
                </button>

                {!isGuestMode ? (
                  <button
                    type="button"
                    onClick={() => setIsGuestMode(true)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#060B19] hover:bg-white/5 border border-white/15 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Guest
                  </button>
                ) : (
                  <form onSubmit={handleGuestSignIn} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Manager name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-32 px-3 py-1.5 rounded-lg bg-[#060B19] border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold cursor-pointer"
                    >
                      Go
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
              {error}
            </div>
          )}

          {/* TAB 1: CREATE ROOM */}
          {activeTab === "new" && (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div data-tour="create-franchise">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    1. Select Your Franchise
                  </span>
                  <span className="text-xs font-semibold text-[#F5C451]">
                    {activeFranchise?.name || selectedTeam}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {TEAMS.map((team) => {
                    const isSelected = selectedTeam === team.id;
                    return (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => setSelectedTeam(team.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer relative ${
                          isSelected
                            ? "bg-[#101A33] border-[#D4AF37] shadow-[0_0_0_1px_rgba(212,175,55,0.3)]"
                            : "bg-[#060B19]/60 border-white/[0.07] hover:border-white/20"
                        }`}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center p-1.5 shrink-0"
                          style={{
                            backgroundColor: `${team.hex}22`,
                            border: `1px solid ${team.hex}45`,
                          }}
                        >
                          <img
                            src={team.logo}
                            alt={team.name}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{team.id}</div>
                          <div className="text-[11px] font-mono text-slate-400">₹120 Cr</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div
                  data-tour="create-format"
                  className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      2. Auction Format
                    </span>
                    <span className="text-xs font-medium text-[#F5C451]">
                      {auctionType === "mega"
                        ? "Mega Auction • ₹120 Cr • Custom Retentions"
                        : auctionType === "mini"
                        ? "Mini Auction • ₹120 Cr • Squad Releases"
                        : auctionType === "sprint8"
                        ? "Sprint (8 Teams) • Fresh Auction"
                        : "Sprint (5 Teams) • Fresh Auction"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { id: "mega", title: "Mega Auction", sub: "10 Teams • Retain 6" },
                      { id: "mini", title: "Mini Auction", sub: "10 Teams • Releases" },
                      { id: "sprint8", title: "Sprint 8", sub: "Max 8 • Fresh Pool" },
                      { id: "sprint5", title: "Sprint 5", sub: "Max 5 • Fresh Pool" },
                    ].map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setAuctionType(fmt.id)}
                        className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                          auctionType === fmt.id
                            ? "bg-[#101A33] text-white border-[#D4AF37]"
                            : "bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.07]"
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{fmt.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{fmt.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    data-tour="create-connection"
                    className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      3. Connection Mode
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setHostingType("cloud")}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                          hostingType === "cloud"
                            ? "bg-[#1D4ED8]/20 text-blue-300 border-[#3B82F6]/40"
                            : "bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]"
                        }`}
                      >
                        <Globe size={14} />
                        <span>Cloud Online</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setHostingType("hotspot")}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                          hostingType === "hotspot"
                            ? "bg-[#D4AF37]/15 text-[#F5C451] border-[#D4AF37]/40"
                            : "bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]"
                        }`}
                      >
                        <Radio size={14} />
                        <span>Hotspot Wi-Fi</span>
                      </button>
                    </div>
                  </div>

                  <div
                    data-tour="create-visibility"
                    className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      4. Room Visibility
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPublicRoom(true)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                          isPublicRoom
                            ? "bg-white/10 text-white border-white/25"
                            : "bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]"
                        }`}
                      >
                        Public Lobby
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPublicRoom(false)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                          !isPublicRoom
                            ? "bg-white/10 text-white border-white/25"
                            : "bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]"
                        }`}
                      >
                        Private Invite
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <LocalPlayRoadmap
                collapsible={true}
                defaultOpen={false}
                onSelectOfflineMode={() => setHostingType("hotspot")}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                data-tour="create-launch"
                className="w-full h-13 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] active:scale-[0.99] text-[#060B19] font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Creating Room...</span>
                  </>
                ) : (
                  <>
                    <span>Launch Auction Room as {selectedTeam}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: JOIN WITH CODE */}
          {activeTab === "join" && (
            <form onSubmit={handleFormSubmit} className="space-y-6 max-w-lg mx-auto py-4">
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 flex items-center justify-center text-[#F5C451] mx-auto mb-3">
                  <Hash size={22} />
                </div>
                <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                  Enter Room Code
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Enter the 6-character cloud code or hotspot room identifier shared by the host.
                </p>
              </div>

              <input
                type="text"
                maxLength={16}
                data-tour="join-code-input"
                placeholder="e.g. 7K2M9P or HOTSPOT-ABCD"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full h-14 rounded-xl bg-[#060B19] border border-white/15 px-4 text-center text-lg font-mono font-bold tracking-[0.2em] text-white uppercase placeholder-slate-600 focus:outline-none focus:border-[#D4AF37]"
              />

              <button
                type="submit"
                disabled={isSubmitting || !roomCode.trim()}
                data-tour="join-submit-btn"
                className="w-full h-12 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] active:scale-[0.99] text-[#060B19] font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Joining Room...</span>
                  </>
                ) : (
                  <>
                    <span>Enter Auction Room</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>

              <LocalPlayRoadmap collapsible={true} defaultOpen={false} />
            </form>
          )}

          {/* TAB 3: PUBLIC LOBBIES */}
          {activeTab === "lobbies" && (
            <div className="space-y-4" data-tour="public-lobbies-panel">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search room code or host..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#060B19] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fetchPublicLobbies(true)}
                  disabled={lobbiesLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101A33] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <RefreshCw size={13} className={lobbiesLoading ? "animate-spin" : ""} />
                  <span>Refresh</span>
                </button>
              </div>

              {lobbiesLoading ? (
                <div className="py-14 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Loader2 size={22} className="animate-spin text-[#D4AF37]" />
                  <span className="text-xs font-medium">Loading public lobbies...</span>
                </div>
              ) : filteredPublicRooms.length === 0 ? (
                <div className="py-14 text-center border border-dashed border-white/10 rounded-xl">
                  <p className="text-xs text-slate-400 mb-3">
                    No active public lobbies on the {selectedServer} server right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("new")}
                    className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold cursor-pointer"
                  >
                    Create a Room
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredPublicRooms.map((room) => (
                    <div
                      key={room.roomId}
                      className="p-4 rounded-xl bg-[#060B19]/70 border border-white/[0.08] hover:border-[#D4AF37]/35 transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white font-mono">
                              #{room.roomId}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#F5C451] border border-[#D4AF37]/25">
                              {room.auctionType}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 block mt-0.5">
                            Host: {room.hostName}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-semibold text-emerald-400 flex items-center gap-1">
                          <Users size={13} />
                          <span>
                            {room.players.length}/
                            {room.auctionType === "sprint5"
                              ? 5
                              : room.auctionType === "sprint8"
                              ? 8
                              : 10}
                          </span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          if (!user) {
                            setError("Please sign in or enter a guest name above to join.");
                            return;
                          }
                          try {
                            const actualServer = room.server || selectedServer;
                            await joinRoomDb(room.roomId, user.uid, {
                              name: user.displayName || "Manager",
                              team: "",
                            });
                            navigate(withServerParam(`/lobby/${room.roomId}`, actualServer));
                          } catch (err) {
                            setError(err.message || "Failed to join room.");
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#101A33] hover:bg-[#D4AF37] text-white hover:text-[#060B19] font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Join Lobby</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: HISTORY */}
          {activeTab === "history" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Past Auctions
                </span>
                <button
                  type="button"
                  onClick={() => fetchHistory(true)}
                  disabled={historyLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101A33] hover:bg-white/10 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  <RefreshCw size={12} className={historyLoading ? "animate-spin" : ""} />
                  <span>Refresh</span>
                </button>
              </div>

              {historyError && (
                <p className="text-xs text-red-400">{historyError}</p>
              )}

              {historyLoading ? (
                <div className="py-12 flex justify-center">
                  <Loader2 size={22} className="animate-spin text-[#D4AF37]" />
                </div>
              ) : historyData.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-white/10 rounded-xl">
                  <p className="text-xs text-slate-400">No auction history recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {historyData.map((session) => {
                    const isExpanded = expandedSession === session.id;
                    return (
                      <div
                        key={session.id}
                        className="p-4 rounded-xl bg-[#060B19]/70 border border-white/[0.08] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div
                            className="flex-1 flex items-center justify-between cursor-pointer min-w-0"
                            onClick={() => setExpandedSession(isExpanded ? null : session.id)}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xs font-bold text-white font-mono">
                                #{session.roomId}
                              </span>
                              <span className="text-xs text-slate-400 truncate">
                                {session.teamName} • {session.date}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-xs font-semibold text-[#F5C451] font-mono">
                                {session.squad.length} Players
                              </span>
                              <ChevronDown
                                size={14}
                                className={`text-slate-400 transition-transform ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSessionToDelete(session)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Delete history entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="pt-3 border-t border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {session.squad.map((p) => (
                              <div
                                key={p.id}
                                className="p-2.5 rounded-lg bg-[#0B1224] border border-white/[0.06] flex items-center justify-between text-xs"
                              >
                                <span className="font-medium text-white truncate mr-2">
                                  {p.name}
                                </span>
                                <span className="text-[#F5C451] font-mono shrink-0">
                                  {p.bid != null ? `₹${formatCrores(p.bid)}Cr` : "Base"}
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
          )}
        </div>
      </main>

      <ConfirmDialog
        isOpen={!!sessionToDelete}
        title="Delete Auction History?"
        description="This will remove the saved session and its team snapshot from your history."
        detail={sessionToDelete ? `Room #${sessionToDelete.roomId} • ${sessionToDelete.teamName}` : ""}
        confirmLabel="Delete"
        onConfirm={handleDeleteHistory}
        onCancel={() => setSessionToDelete(null)}
      />

      <Footer />
    </div>
  );
}
