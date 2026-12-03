import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuction } from "../contexts/AuctionContext";
import { useGuidedTour } from "../contexts/GuidedTourContext";
import { TOUR_MODES } from "../lib/guidedTourSteps";
import { normalizeRoomCode, isHotspotRoomCode } from "../lib/roomCodes";
import { withServerParam } from "../lib/auctionServers";
import { TEAMS } from "../data/teams";
import {
  Users,
  Trophy,
  ChevronDown,
  ChevronUp,
  Radio,
  Coins,
  Bot,
  Volume2,
  ArrowRight,
  PlusCircle,
  Hash,
  Gavel,
  Compass,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { buildCanonicalUrl } from "../lib/seo";

const LANDING_FAQS = [
  {
    q: "How do I host or play an IPL Mega Auction online?",
    a: "Open the Auction Room Hub, create a public or private room, pick one of the 10 IPL franchises, and share the 6-character room code with friends—or click Fill Bots to play solo against autonomous AI managers.",
  },
  {
    q: "What are the purse, squad size, and overseas player rules?",
    a: "Each franchise starts with a ₹120 Cr salary cap, builds an 18–25 player squad, and is capped at 8 overseas players in the squad (4 in the Playing XI). Bid increments are +₹20L below ₹5 Cr and +₹25L at or above ₹5 Cr.",
  },
  {
    q: "Can we play together offline over mobile hotspot?",
    a: "Yes. Choose Hotspot / Wi-Fi Mode to generate a HOTSPOT-XXXX code and sync bids across devices on the same hotspot or local Wi-Fi at sub-5ms latency with zero cloud limits.",
  },
  {
    q: "Is CrickAuction free to use?",
    a: "Yes. CrickAuction is 100% free with unlimited rooms, all 289 IPL players, Squad Strength Index analytics, and downloadable high-resolution squad cards.",
  },
];

const LANDING_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${buildCanonicalUrl("/") }#webpage`,
      url: buildCanonicalUrl("/"),
      name: "CrickAuction — IPL Auction Simulator & Live Mega Auction 2026",
      isPartOf: { "@id": `${buildCanonicalUrl("/")}#website` },
      about: { "@id": `${buildCanonicalUrl("/")}#app` },
      inLanguage: "en",
    },
    {
      "@type": "HowTo",
      name: "How to Play IPL Mega Auction on CrickAuction",
      description:
        "Host a live multiplayer or solo AI IPL Mega Auction in 3 steps.",
      totalTime: "PT2M",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Create or Join Room",
          text: "Spin up a public or private room in one tap, or host locally over mobile hotspot.",
          url: buildCanonicalUrl("/rooms"),
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Claim Your Franchise",
          text: "Select CSK, MI, RCB, or any of the 10 IPL franchises and lock in retentions or fill empty seats with AI bots.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Bid & Build Your XI",
          text: "Outbid rivals under the hammer with ₹120 Cr purse discipline and inspect your final Championship Squad Strength Index.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: LANDING_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function LandingPage() {
  useDocumentTitle(
    "CrickAuction — IPL Auction Simulator & Live Mega Auction 2026",
    "Play the ultimate multiplayer IPL Auction Simulator online or over mobile hotspot. Manage a ₹120 Cr purse, bid on 289 IPL players with friends or AI managers, and build your championship XI.",
    false,
    { canonicalPath: "/", schema: LANDING_SCHEMA },
  );

  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinRoomDb } = useAuction();
  const { startTour } = useGuidedTour();
  const [quickCode, setQuickCode] = useState("");
  const [quickCodeError, setQuickCodeError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [isStepsOpen, setIsStepsOpen] = useState(false);

  const handleQuickJoin = async (e) => {
    e.preventDefault();
    if (!quickCode.trim()) return;

    const code = normalizeRoomCode(quickCode.trim());
    if (isHotspotRoomCode(code)) {
      navigate(`/lobby/${code}?local=true&server=local`);
      return;
    }

    if (!user) {
      navigate(`/rooms?tab=join&code=${encodeURIComponent(code)}`);
      return;
    }

    setIsJoining(true);
    setQuickCodeError("");
    try {
      const resolvedServer = await joinRoomDb(code, user.uid, {
        name: user.displayName || "Manager",
        team: "",
      });
      navigate(withServerParam(`/lobby/${code}`, resolvedServer));
    } catch (err) {
      setQuickCodeError(err.message || "Could not find or join this room.");
      setTimeout(() => setQuickCodeError(""), 4000);
    } finally {
      setIsJoining(false);
    }
  };

  const features = [
    {
      icon: Users,
      title: "Synchronized Multiplayer",
      desc: "Sub-second paddle bidding, universal clock offset sync, and instant outbid feedback across every device.",
      tag: "Live Sync",
    },
    {
      icon: Bot,
      title: "Autonomous AI Managers",
      desc: "Fill empty franchise desks with smart bots that value marquee tiers, protect purse minimums, and bid tactically.",
      tag: "Solo & Co-op",
    },
    {
      icon: Trophy,
      title: "Squad Strength Index",
      desc: "Post-auction analytics evaluating your Playing XI power, role balance, and bench depth automatically.",
      tag: "Analytics",
    },
    {
      icon: Coins,
      title: "Official IPL 2026 Rules",
      desc: "₹120 Cr franchise purse, 18–25 squad size enforcement, 8 overseas cap, and Mega Auction retentions.",
      tag: "Authentic",
    },
    {
      icon: Volume2,
      title: "Voice Auctioneer & FX",
      desc: "Live synthetic voice calling bids, final-call countdown cues, gavel strikes, and downloadable sold cards.",
      tag: "Audio HUD",
    },
    {
      icon: Radio,
      title: "Zero-Lag Hotspot Mode",
      desc: "Run rooms directly over your phone hotspot or local Wi-Fi with sub-5ms response and zero cloud limits.",
      tag: "Offline Ready",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Create or Join Room",
      desc: "Spin up a public or private room in one tap, or host locally over mobile hotspot.",
    },
    {
      num: "02",
      title: "Claim Your Franchise",
      desc: "Select CSK, MI, RCB, or any of the 10 IPL franchises and lock in retentions.",
    },
    {
      num: "03",
      title: "Bid & Build Your XI",
      desc: "Outbid rivals under the hammer and inspect your final championship rating.",
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] flex flex-col font-sans relative">
      <Navbar />

      <main className="flex-1">
      {/* ── HERO SECTION WITH STADIUM BACKDROP ── */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        {/* Atmospheric Stadium Photo */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/hero-stadium.jpg"
            alt="Floodlit IPL Cricket Stadium"
            className="w-full h-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B19] via-[#060B19]/88 to-[#060B19]/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060B19] via-transparent to-[#060B19]/70" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5C451]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5C451]" />
              <span>IPL 2026 Mega Auction Simulator</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.96] text-white">
              Build Your{" "}
              <span className="ipl-text-gradient block sm:inline">
                Championship XI
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Host real-time multiplayer IPL auctions online or over mobile hotspot. Manage your{" "}
              <span className="text-white font-semibold font-mono tabular-nums">₹120 Cr</span>{" "}
              purse, battle rival franchises and smart AI managers, and assemble a title-winning squad.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 max-w-md">
              <Link
                to="/rooms?tab=new"
                data-tour="landing-create-cta"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 transition-all active:scale-[0.98]"
              >
                <PlusCircle size={16} />
                <span>Create Room</span>
              </Link>

              <Link
                to="/rooms?tab=join"
                data-tour="landing-join-cta"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1224]/90 hover:bg-[#101A33] border border-white/15 hover:border-[#D4AF37]/40 text-white font-bold text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 transition-all active:scale-[0.98]"
              >
                <Hash size={16} className="text-[#D4AF37]" />
                <span>Join Room</span>
              </Link>
            </div>

            {/* Inline Quick-Join Code Bar */}
            <form
              onSubmit={handleQuickJoin}
              data-tour="landing-quick-join"
              className="max-w-md flex items-center gap-2 rounded-xl ipl-glass p-1.5 focus-within:border-[#D4AF37]/50 transition-colors"
            >
              <input
                type="text"
                placeholder="Enter 6-char room code..."
                value={quickCode}
                onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
                maxLength={16}
                className="w-full bg-transparent px-3 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isJoining || !quickCode.trim()}
                className="shrink-0 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-all cursor-pointer"
              >
                {isJoining ? "..." : "Join"}
              </button>
            </form>
            {quickCodeError && (
              <p className="text-xs text-red-400 font-medium">{quickCodeError}</p>
            )}

            {/* Minimal Telemetry Strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Coins size={13} className="text-[#D4AF37]" />
                <span className="font-mono tabular-nums text-slate-200">₹120 Cr</span> Purse
              </span>
              <span className="flex items-center gap-1.5">
                <Trophy size={13} className="text-[#D4AF37]" />
                10 IPL Franchises
              </span>
              <span className="flex items-center gap-1.5">
                <Radio size={13} className="text-emerald-400" />
                Cloud & Hotspot
              </span>
              <button
                type="button"
                onClick={() => startTour(TOUR_MODES.FULL)}
                className="inline-flex items-center gap-1.5 text-[#F5C451] hover:text-white font-semibold transition-colors cursor-pointer"
              >
                <Compass size={13} />
                <span className="underline underline-offset-4">Take Guided Tour</span>
              </button>
            </div>
          </div>

          {/* Right Minimal Visual Stage Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl ipl-glass overflow-hidden shadow-2xl">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#060B19]">
                <img
                  src="/images/auction-gavel.jpg"
                  alt="Championship Auction Gavel"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1224] via-transparent to-transparent" />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#060B19]/80 backdrop-blur-md border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F5C451]">
                  <Gavel size={11} />
                  <span>Live Hammer Protocol</span>
                </div>
              </div>

              <div className="p-5 grid grid-cols-3 divide-x divide-white/[0.08] text-center">
                <div className="px-2">
                  <span className="block font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                    ₹120 Cr
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">
                    Salary Cap
                  </span>
                </div>
                <div className="px-2">
                  <span className="block font-mono text-lg sm:text-xl font-bold text-[#F5C451] tabular-nums">
                    18–25
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">
                    Squad Slots
                  </span>
                </div>
                <div className="px-2">
                  <span className="block font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                    Max 8
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">
                    Overseas
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 10 IPL FRANCHISES SHOWCASE ── */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-14">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Official IPL Franchises
          </h2>
          <span className="text-[11px] font-mono text-slate-500">10 Teams • ₹120 Cr Purse</span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
          {TEAMS.map((team) => (
            <div
              key={team.id}
              className="group rounded-xl ipl-glass-subtle hover:border-[#D4AF37]/40 p-2.5 flex flex-col items-center justify-center text-center transition-all"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center p-1.5 mb-2 transition-transform group-hover:scale-105"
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
              <span className="text-xs font-bold tracking-wide text-white">{team.id}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── CORE CAPABILITIES GRID ── */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Auction Engine
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white mt-1">
              Built for Serious Cricket Strategists
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Minimal interface, tournament-grade rules, and real-time sync so the focus stays on the bidding war.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="rounded-2xl ipl-glass hover:border-[#D4AF37]/35 p-6 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl ipl-glass-subtle flex items-center justify-center text-[#F5C451]">
                      <Icon size={18} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 border border-white/[0.08] px-2.5 py-0.5 rounded-full">
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">{f.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TROPHY SHOWCASE & 3-STEP QUICK START ── */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-16">
        <div className="rounded-2xl ipl-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative min-h-[220px] bg-[#060B19]">
            <img
              src="/images/trophy-stage.jpg"
              alt="IPL Championship Trophy"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-transparent to-[#0B1224]" />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                  Quick Start
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white mt-1">
                  From Lobby to Championship in 3 Steps
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Create a room, claim your franchise, and compete in real time or over local hotspot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsStepsOpen(!isStepsOpen)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#101A33] hover:border-[#D4AF37]/40 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                <span>{isStepsOpen ? "Hide" : "Steps"}</span>
                {isStepsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>

            {isStepsOpen && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/[0.07]">
                {steps.map((s) => (
                  <div
                    key={s.num}
                    className="rounded-xl border border-white/[0.06] bg-[#060B19]/60 p-4"
                  >
                    <span className="font-mono text-xs font-bold text-[#D4AF37] block mb-1.5">
                      {s.num}
                    </span>
                    <h3 className="text-xs font-bold text-white mb-1">{s.title}</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/rooms?tab=new"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider px-5 py-3 transition-all"
              >
                <span>Launch Auction Room</span>
                <ArrowRight size={14} />
              </Link>
              <button
                type="button"
                onClick={() => startTour(TOUR_MODES.FULL)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 hover:border-[#D4AF37]/60 bg-[#D4AF37]/10 px-5 py-3 text-xs font-semibold text-[#F5C451] transition-all cursor-pointer"
              >
                <Compass size={14} />
                <span>Interactive Tour</span>
              </button>
              <Link
                to="/guide"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 hover:border-white/25 bg-white/[0.03] px-5 py-3 text-xs font-semibold text-slate-200 transition-all"
              >
                <span>Read Official Rulebook</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── QUICK ANSWERS (SEO & AI SEARCH) ── */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              Quick Answers
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white mt-1">
              IPL Auction Rules &amp; Simulator FAQ
            </h2>
          </div>
          <Link
            to="/guide"
            className="text-xs font-semibold text-[#F5C451] hover:text-white transition-colors underline underline-offset-4"
          >
            View full rulebook &amp; playbooks →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LANDING_FAQS.map((item) => (
            <article
              key={item.q}
              className="rounded-2xl ipl-glass p-5 flex flex-col gap-2"
            >
              <h3 className="text-sm font-bold text-white">{item.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
}
