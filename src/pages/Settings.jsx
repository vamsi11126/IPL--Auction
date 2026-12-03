import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  User,
  Volume2,
  Compass,
  MessageSquarePlus,
  Shield,
  Check,
  LogIn,
  LogOut,
  Save,
  Loader2,
  Globe,
  Radio,
  Sparkles,
  RotateCcw,
  PlusCircle,
  Hash,
  Play,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FeedbackForm from '../components/FeedbackForm';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../contexts/AuthContext';
import { useUserSettings } from '../contexts/UserSettingsContext';
import { useGuidedTour } from '../contexts/GuidedTourContext';
import { TOUR_MODES } from '../lib/guidedTourSteps';
import { TEAMS } from '../data/teams';
import { formatAuthError } from '../utils/authErrors';
import { getAvailableServers } from '../lib/firebase';
import { getPreferredServer, setPreferredServer } from '../lib/auctionServers';

const TABS = [
  { id: 'profile', label: 'Profile & Defaults', icon: User },
  { id: 'audio', label: 'Audio & Arena', icon: Volume2 },
  { id: 'tour', label: 'Guided Tour', icon: Compass },
  { id: 'feedback', label: 'Feedback', icon: MessageSquarePlus },
  { id: 'privacy', label: 'Privacy & Data', icon: Shield },
];

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

const AUCTION_FORMATS = [
  { id: 'mega', title: 'Mega Auction', sub: '10 Teams • Retain 6' },
  { id: 'mini', title: 'Mini Auction', sub: '10 Teams • Releases' },
  { id: 'sprint8', title: 'Sprint 8', sub: 'Max 8 • Fresh Pool' },
  { id: 'sprint5', title: 'Sprint 5', sub: 'Max 5 • Fresh Pool' },
];

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]">
      <div className="min-w-0">
        <div className="text-xs sm:text-sm font-semibold text-white">{label}</div>
        {description && (
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-[#D4AF37]' : 'bg-white/15'
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-[#060B19] transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  useDocumentTitle(
    'User Settings & Feedback | CrickAuction',
    'Manage your CrickAuction manager profile, default franchise, audio & voice preferences, guided tour, and share feedback.',
    true
  );

  const navigate = useNavigate();
  const { tab: routeTab } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const resolvedTab = useMemo(() => {
    const queryTab = searchParams.get('tab');
    if (queryTab && VALID_TAB_IDS.has(queryTab)) return queryTab;
    if (routeTab && VALID_TAB_IDS.has(routeTab)) return routeTab;
    return 'profile';
  }, [routeTab, searchParams]);

  const [activeTab, setActiveTab] = useState(resolvedTab);
  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    if (routeTab) {
      navigate(`/settings?tab=${tabId}`, { replace: true });
    } else {
      setSearchParams({ tab: tabId });
    }
  };

  const { user, loginWithGoogle, loginAsGuest, updateDisplayName, logout } = useAuth();
  const { settings, updateSettings, resetSettings } = useUserSettings();
  const { startTour, resetTour } = useGuidedTour();

  // Account & manager profile states
  const [managerName, setManagerName] = useState(user?.displayName || '');
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState({ type: '', text: '' });
  const [authBusy, setAuthBusy] = useState(false);
  const [guestInput, setGuestInput] = useState('');
  const [showGuestInput, setShowGuestInput] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    setManagerName(user?.displayName || '');
  }, [user?.displayName]);

  // Preferred server
  const availableServers = useMemo(() => getAvailableServers(), []);
  const [preferredServer, setPreferredServerState] = useState(() => getPreferredServer());

  const handleServerSelect = (serverId) => {
    setPreferredServerState(serverId);
    setPreferredServer(serverId);
  };

  // Available TTS voices
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const handleTestVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      'Sold! Virat Kohli goes to Royal Challengers Bengaluru for eighteen crores.'
    );
    const chosen = voices.find((v) => v.name === settings.ttsVoiceName) || voices[0];
    if (chosen) utterance.voice = chosen;
    utterance.rate = settings.ttsSpeed;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  // Cookie consent state
  const [cookieConsent, setCookieConsent] = useState(() => {
    if (typeof window === 'undefined') return 'unset';
    return window.localStorage.getItem('cookie_consent_status') || 'unset';
  });
  const [resetNotice, setResetNotice] = useState(false);

  const handleCookieChoice = (status) => {
    try {
      window.localStorage.setItem('cookie_consent_status', status);
    } catch {
      // ignore storage errors
    }
    setCookieConsent(status);
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!managerName.trim()) {
      setNameFeedback({ type: 'error', text: 'Manager name cannot be empty.' });
      return;
    }
    setIsSavingName(true);
    setNameFeedback({ type: '', text: '' });
    try {
      await updateDisplayName(managerName.trim());
      setNameFeedback({ type: 'success', text: 'Manager name updated.' });
      setTimeout(() => setNameFeedback({ type: '', text: '' }), 3000);
    } catch (err) {
      setNameFeedback({ type: 'error', text: err.message || 'Could not update name.' });
    } finally {
      setIsSavingName(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGuestSignIn = async (e) => {
    e.preventDefault();
    if (!guestInput.trim()) {
      setAuthError('Enter a manager name to continue as guest.');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      await loginAsGuest(guestInput.trim());
      setShowGuestInput(false);
      setGuestInput('');
    } catch {
      setAuthError('Guest login failed. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetAll = () => {
    resetSettings();
    setPreferredServer('primary');
    setPreferredServerState('primary');
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3000);
  };

  const isGuest = user?.isAnonymous || (user && user.providerData?.length === 0);

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
        {/* Page Heading */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Manager Preferences
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white mt-0.5">
              Settings &amp; Feedback
            </h1>
          </div>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl border border-white/10 bg-[#0B1224] hover:border-[#D4AF37]/40 text-xs font-semibold text-slate-200 transition-colors"
          >
            <span>Back to Room Hub</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar / Mobile Tab Strip */}
          <aside className="lg:col-span-4 rounded-2xl ipl-glass p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap text-left ${
                    active
                      ? 'bg-[#D4AF37] text-[#060B19]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Content Panel */}
          <section className="lg:col-span-8 rounded-2xl ipl-glass p-5 sm:p-7 shadow-2xl space-y-6">
            {/* TAB 1: PROFILE & DEFAULTS */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                    Manager Profile &amp; Defaults
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage your account identity and default settings used whenever you create a new auction room.
                  </p>
                </div>

                {/* Account Card */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#060B19]/70 border border-white/[0.08] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {user?.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Manager'}
                          className="w-12 h-12 rounded-xl border border-[#D4AF37]/40 object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5C451] font-display text-xl font-extrabold shrink-0">
                          {(user?.displayName || 'M')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white truncate">
                            {user ? user.displayName || 'Manager' : 'Not Signed In'}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              !user
                                ? 'bg-slate-500/10 text-slate-400 border-white/10'
                                : isGuest
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            }`}
                          >
                            {!user ? 'Signed Out' : isGuest ? 'Guest Session' : 'Google Verified'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {user?.email || (user ? 'Guest sessions save locally until linked' : 'Sign in to save auction history & sync rooms')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {user ? (
                        <>
                          {isGuest && (
                            <button
                              type="button"
                              onClick={handleGoogleSignIn}
                              disabled={authBusy}
                              className="px-3.5 py-2 rounded-xl bg-white text-[#060B19] hover:bg-slate-100 text-xs font-bold cursor-pointer transition-colors"
                            >
                              Switch to Google
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={logout}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1224] hover:bg-red-500/15 border border-white/10 hover:border-red-500/35 text-xs font-semibold text-slate-300 hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <LogOut size={13} />
                            <span>Sign Out</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={authBusy}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#060B19] hover:bg-slate-100 text-xs font-bold cursor-pointer"
                          >
                            <LogIn size={13} />
                            <span>Google</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowGuestInput((v) => !v)}
                            className="px-3.5 py-2 rounded-xl bg-[#0B1224] border border-white/15 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/40 cursor-pointer"
                          >
                            Guest
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {!user && showGuestInput && (
                    <form onSubmit={handleGuestSignIn} className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
                      <input
                        type="text"
                        placeholder="Enter manager name..."
                        value={guestInput}
                        onChange={(e) => setGuestInput(e.target.value)}
                        maxLength={32}
                        className="flex-1 bg-[#0B1224] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <button
                        type="submit"
                        disabled={authBusy}
                        className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold cursor-pointer"
                      >
                        Continue
                      </button>
                    </form>
                  )}

                  {authError && (
                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 p-2.5 rounded-xl">
                      {authError}
                    </p>
                  )}

                  {user && (
                    <form
                      onSubmit={handleSaveName}
                      className="pt-3 border-t border-white/[0.06] space-y-2"
                    >
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Manager Display Name
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={managerName}
                          onChange={(e) => setManagerName(e.target.value)}
                          maxLength={32}
                          placeholder="Your auctioneer / manager alias"
                          className="flex-1 bg-[#0B1224] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="submit"
                          disabled={isSavingName || !managerName.trim()}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-40"
                        >
                          {isSavingName ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          <span>Save Name</span>
                        </button>
                      </div>
                      {nameFeedback.text && (
                        <p
                          className={`text-xs font-medium ${
                            nameFeedback.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {nameFeedback.text}
                        </p>
                      )}
                    </form>
                  )}
                </div>

                {/* Default Franchise */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Favorite / Default Franchise
                    </span>
                    <span className="text-xs font-semibold text-[#F5C451]">
                      {TEAMS.find((t) => t.id === settings.defaultTeam)?.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {TEAMS.map((team) => {
                      const selected = settings.defaultTeam === team.id;
                      return (
                        <button
                          key={team.id}
                          type="button"
                          onClick={() => updateSettings({ defaultTeam: team.id })}
                          className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                            selected
                              ? 'bg-[#101A33] border-[#D4AF37] shadow-[0_0_0_1px_rgba(212,175,55,0.3)]'
                              : 'bg-[#060B19]/60 border-white/[0.07] hover:border-white/20'
                          }`}
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center p-1 shrink-0"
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
                          <span className="text-xs font-bold text-white">{team.id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Default Room Creation Options */}
                <div className="space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Default Auction Format
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {AUCTION_FORMATS.map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => updateSettings({ defaultAuctionType: fmt.id })}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          settings.defaultAuctionType === fmt.id
                            ? 'bg-[#101A33] border-[#D4AF37] text-white'
                            : 'bg-[#060B19]/60 border-white/[0.07] text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{fmt.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{fmt.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      Default Connection Mode
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateSettings({ defaultHostingType: 'cloud' })}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
                          settings.defaultHostingType === 'cloud'
                            ? 'bg-[#1D4ED8]/20 text-blue-300 border-[#3B82F6]/40'
                            : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]'
                        }`}
                      >
                        <Globe size={13} />
                        <span>Cloud</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ defaultHostingType: 'hotspot' })}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
                          settings.defaultHostingType === 'hotspot'
                            ? 'bg-[#D4AF37]/15 text-[#F5C451] border-[#D4AF37]/40'
                            : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]'
                        }`}
                      >
                        <Radio size={13} />
                        <span>Hotspot</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      Default Room Visibility
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateSettings({ defaultIsPublic: true })}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                          settings.defaultIsPublic
                            ? 'bg-white/10 text-white border-white/25'
                            : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]'
                        }`}
                      >
                        Public Lobby
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ defaultIsPublic: false })}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                          !settings.defaultIsPublic
                            ? 'bg-white/10 text-white border-white/25'
                            : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]'
                        }`}
                      >
                        Private Invite
                      </button>
                    </div>
                  </div>
                </div>

                {availableServers.length > 1 && (
                  <div className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07]">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      Preferred Auction Server
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {availableServers.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleServerSelect(srv.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            preferredServer === srv.id
                              ? 'bg-[#D4AF37]/15 text-[#F5C451] border-[#D4AF37]/40'
                              : 'bg-[#0B1224] text-slate-400 hover:text-white border-white/[0.06]'
                          }`}
                        >
                          {srv.label} ({srv.description})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: AUDIO & ARENA */}
            {activeTab === 'audio' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                    Audio, Voice &amp; Arena FX
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Customize the live synthetic voice auctioneer, sound effects, and celebrations inside auction rooms.
                  </p>
                </div>

                <ToggleSwitch
                  checked={settings.ttsEnabled}
                  onChange={(val) => updateSettings({ ttsEnabled: val })}
                  label="Voice Auctioneer (Text-to-Speech)"
                  description="Announces incoming players, live bids, sold prices, and pause/resume updates automatically."
                />

                <div
                  className={`p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07] space-y-4 ${
                    !settings.ttsEnabled ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">Auctioneer Speech Speed</span>
                      <span className="font-mono font-bold text-[#F5C451]">
                        {settings.ttsSpeed.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.5"
                      step="0.05"
                      value={settings.ttsSpeed}
                      onChange={(e) => updateSettings({ ttsSpeed: parseFloat(e.target.value) })}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>

                  {voices.length > 0 && (
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-white">
                        Preferred Voice
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <select
                          value={settings.ttsVoiceName}
                          onChange={(e) => updateSettings({ ttsVoiceName: e.target.value })}
                          className="flex-1 bg-[#0B1224] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                        >
                          <option value="" className="bg-[#060B19] text-white">
                            Auto (Recommended Auctioneer Voice)
                          </option>
                          {voices.map((v) => (
                            <option key={v.name} value={v.name} className="bg-[#060B19] text-white">
                              {v.name} ({v.lang})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleTestVoice}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#101A33] hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#F5C451] cursor-pointer"
                        >
                          <Play size={13} />
                          <span>Test Voice</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <ToggleSwitch
                  checked={settings.soundEffectsEnabled}
                  onChange={(val) => updateSettings({ soundEffectsEnabled: val })}
                  label="Team Anthems &amp; Countdown Beeps"
                  description="Plays franchise celebration anthems on sold players, unsold chimes, and final 5-second countdown ticks."
                />

                <ToggleSwitch
                  checked={settings.confettiEnabled}
                  onChange={(val) => updateSettings({ confettiEnabled: val })}
                  label="Sold Celebration Confetti"
                  description="Triggers confetti bursts across the arena when a player is hammered sold to a franchise."
                />
              </div>
            )}

            {/* TAB 3: GUIDED TOUR */}
            {activeTab === 'tour' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                      Interactive Guided Tour
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Walk through creating an auction room, choosing formats, and joining via room code or public lobbies.
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      settings.tourCompleted
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-[#D4AF37]/10 text-[#F5C451] border-[#D4AF37]/30'
                    }`}
                  >
                    {settings.tourCompleted ? 'Tour Completed' : 'Not Completed'}
                  </span>
                </div>

                <ToggleSwitch
                  checked={settings.autoStartTour}
                  onChange={(val) => updateSettings({ autoStartTour: val })}
                  label="Prompt Guided Tour on First Visit"
                  description="Show a quick welcome tour prompt for new browsers that have not completed the walkthrough yet."
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => startTour(TOUR_MODES.FULL)}
                    className="p-4 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-left transition-all cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <Sparkles size={18} />
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider">
                        Full Tour
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        Home + Create + Join
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startTour(TOUR_MODES.CREATE)}
                    className="p-4 rounded-xl bg-[#060B19]/70 hover:bg-[#101A33] border border-white/10 hover:border-[#D4AF37]/40 text-left transition-all cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <PlusCircle size={18} className="text-[#D4AF37]" />
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-wider">
                        Create Room Tour
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Franchise, format &amp; hotspot
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startTour(TOUR_MODES.JOIN)}
                    className="p-4 rounded-xl bg-[#060B19]/70 hover:bg-[#101A33] border border-white/10 hover:border-[#D4AF37]/40 text-left transition-all cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <Hash size={18} className="text-[#D4AF37]" />
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-wider">
                        Join Room Tour
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Room codes &amp; public lobbies
                      </div>
                    </div>
                  </button>
                </div>

                <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Want the first-visit tour prompt to appear again?
                  </span>
                  <button
                    type="button"
                    onClick={resetTour}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1224] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>Reset Tour State</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: FEEDBACK */}
            {activeTab === 'feedback' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                    Share Feedback
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Help improve CrickAuction — report bugs, suggest new auction rules, or share UI/UX ideas.
                  </p>
                </div>

                <FeedbackForm />
              </div>
            )}

            {/* TAB 5: PRIVACY & DATA */}
            {activeTab === 'privacy' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                    Privacy &amp; Local Storage
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Review your consent preferences and reset local CrickAuction browser settings anytime.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      Cookie &amp; Essential Storage Consent
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Current status:{' '}
                      <span className="font-semibold text-[#F5C451] uppercase">
                        {cookieConsent}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCookieChoice('declined')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        cookieConsent === 'declined'
                          ? 'bg-white/10 text-white border-white/30'
                          : 'bg-[#0B1224] text-slate-400 border-white/10 hover:text-white'
                      }`}
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCookieChoice('accepted')}
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        cookieConsent === 'accepted'
                          ? 'bg-[#D4AF37] text-[#060B19]'
                          : 'bg-[#0B1224] text-slate-300 border border-white/10 hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <Check size={13} />
                      <span>Accept</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    to="/privacy"
                    className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07] hover:border-[#D4AF37]/35 flex items-center justify-between text-xs font-semibold text-slate-200 transition-colors"
                  >
                    <span>Read Privacy Policy</span>
                    <ArrowRight size={14} className="text-[#D4AF37]" />
                  </Link>
                  <Link
                    to="/terms"
                    className="p-4 rounded-xl bg-[#060B19]/60 border border-white/[0.07] hover:border-[#D4AF37]/35 flex items-center justify-between text-xs font-semibold text-slate-200 transition-colors"
                  >
                    <span>Read Terms &amp; Conditions</span>
                    <ArrowRight size={14} className="text-[#D4AF37]" />
                  </Link>
                </div>

                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5">
                      <Sliders size={14} className="text-red-400" />
                      <span>Reset All Settings</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Restore default franchise, format, audio, and guided tour preferences.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-xs font-bold text-red-300 cursor-pointer transition-colors shrink-0"
                  >
                    <RotateCcw size={13} />
                    <span>{resetNotice ? 'Defaults Restored!' : 'Reset to Defaults'}</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
