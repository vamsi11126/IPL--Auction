import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Coins,
  Users,
  TrendingUp,
  Wifi,
  BookOpen,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { buildBreadcrumbSchema, buildCanonicalUrl } from '../lib/seo';

const FAQS = [
  {
    q: 'What is the purse budget for each franchise in the IPL 2026 Mega Auction?',
    a: 'In the official IPL 2026 Mega Auction rules simulated here, each franchise starts with a maximum purse budget of ₹120.00 Crore. In sprint modes, budget scales proportionally: ₹60.00 Crore for the 11-Player Classic, and ₹30.00 Crore for the 5-Player Mini Sprint.',
  },
  {
    q: 'What are the squad composition and overseas player limits?',
    a: 'Each franchise squad can hold a maximum of 25 players and must maintain at least 18 players. Out of the 25 squad members, a maximum of 8 overseas (international) players are allowed. In an active playing XI on match day, a maximum of 4 overseas players can be fielded.',
  },
  {
    q: 'What are the official paddle bid increments?',
    a: 'Bidding increments adhere to professional IPL auction standards: Under ₹5.00 Crore, every bid increases the price by ₹20 Lakhs (+₹0.20 Cr). Once the player reaches or crosses ₹5.00 Crore, the increment steps up to ₹25 Lakhs (+₹0.25 Cr) per paddle raise.',
  },
  {
    q: 'How does the Autonomous AI Bot Bidding Engine calculate bids?',
    a: 'Our proprietary bot valuation algorithm evaluates each player based on their T20 impact rating, set tier (Marquee, Capped Indian, Overseas Specialist, Uncapped), existing squad needs, and remaining purse capacity. Bots preserve mandatory budget for unfilled squad slots, hesitate realistically at high prices, and deploy clutch bids when rival bids stall.',
  },
  {
    q: 'How does the Offline / Hotspot Mode work without internet?',
    a: 'Offline / Hotspot Mode runs on an in-memory client engine and local network bridge. By connecting your friends to your phone hotspot or local Wi-Fi, auction room state synchronizes between your devices at sub-5ms LAN speed with zero mobile data consumed, zero Firebase RTDB quota, and zero cloud latency.',
  },
  {
    q: 'What happens if a player disconnects during a live auction?',
    a: 'The game uses real-time state synchronization. If a player refreshes their browser or briefly loses connection, they will seamlessly rejoin the live bidding room with the exact current purse and squad state intact.',
  },
  {
    q: 'Can I play solo against AI Bots?',
    a: 'Yes. Create a room, select your team, and click the "Fill Bots" button at the top of the lobby. Smart AI franchise managers will immediately fill all remaining empty franchises with authentic bidding personalities.',
  },
  {
    q: 'Is CrickAuction completely free to play?',
    a: 'Yes! CrickAuction is a 100% free community cricket simulation platform. You can create unlimited cloud or local hotspot rooms, draft championship squads with friends, and export custom high-resolution squad cards with zero paywalls.',
  },
];

const STRATEGY_PLAYBOOKS = [
  {
    tag: 'Aggressive Spine',
    title: 'The Top-Heavy Marquee Strategy',
    teams: 'MI & RCB Archetype',
    desc: 'Commit 40–50% of the ₹120 Cr purse on 3–4 elite A-tier match winners (elite pacers, explosive openers, 360° finishers). Fill remaining slots with smart domestic uncapped scouting picks at base prices.',
    stat: '₹45–60 Cr on Top 4',
  },
  {
    tag: 'Balanced Spread',
    title: 'The Moneyball Depth Playbook',
    teams: 'KKR & RR Archetype',
    desc: 'Avoid price wars on ₹20+ Cr marquee stars. Instead, acquire 6–8 high-utility players in the ₹6–10 Cr bracket to construct balanced bowling partnerships, dual all-rounders, and versatile batting depth.',
    stat: '₹8–10 Cr Average Cost',
  },
  {
    tag: 'Spine & Spin Control',
    title: 'The Tactical Anchor Approach',
    teams: 'CSK & GT Archetype',
    desc: 'Prioritize experienced leadership, mystery spinners, and specialized death-overs bowlers. Retain purse flexibility to pounce on marquee players who slip into accelerated rounds at discounted rates.',
    stat: 'Sub-₹5 Cr Clutch Value',
  },
];

const GUIDE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      url: buildCanonicalUrl('/guide'),
      name: 'Rulebook & Game Guide | CrickAuction',
      inLanguage: 'en',
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Game Guide & Rulebook', path: '/guide' },
    ]),
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  ],
};

const GameGuide = () => {
  useDocumentTitle(
    'Rulebook & Game Guide | CrickAuction',
    'Comprehensive IPL Mega Auction 2026 rules, purse mathematics, atomic bidding increments, franchise playbooks, AI bot engine, and offline hotspot mode.',
    false,
    { canonicalPath: '/guide', schema: GUIDE_SCHEMA }
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeSection, setActiveSection] = useState('modes');
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const sections = [
    { id: 'modes', label: '1. Game modes' },
    { id: 'how-to-play', label: '2. How to play' },
    { id: 'hotspot', label: '3. Offline / Hotspot mode' },
    { id: 'purse-rules', label: '4. Purse rules & bid tiers' },
    { id: 'playbooks', label: '5. Franchise playbooks' },
    { id: 'bots', label: '6. AI bot engine' },
    { id: 'faq', label: '7. FAQ' },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );

    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 10) {
        setActiveSection(sections[sections.length - 1].id);
      }
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  const gameModes = [
    {
      id: 'mega',
      title: 'Mega Auction',
      subtitle: 'Official IPL Regulations',
      budget: '₹120.0 Cr',
      squad: '18–25 players',
      overseas: '8 maximum',
      description:
        'The authentic IPL Mega Auction format with official player retentions. Franchises retain up to 6 players from their previous squad with deduction slabs from ₹120.0 Cr. Live bidding runs only for leftover slots among released players.',
    },
    {
      id: 'mini',
      title: 'Mini Auction',
      subtitle: 'Custom Squad Releases',
      budget: '₹120.0 Cr',
      squad: '18–25 players',
      overseas: '8 maximum',
      description:
        'Mini auction format where teams release unwanted players from their existing squad into the auction pool. Remaining purse from ₹120.0 Cr after kept players is used to bid for remaining squad slots.',
    },
    {
      id: 'sprint8',
      title: 'Sprint (8 Teams)',
      subtitle: '8 Franchises • Fresh Auction',
      budget: '₹120.0 Cr',
      squad: '18–25 players',
      overseas: '8 maximum',
      description:
        'Competitive 8-franchise auction where the room is strictly capped to 8 participants. All players start unassigned in the auction pool and must be bought live during the auction.',
    },
    {
      id: 'sprint5',
      title: 'Sprint (5 Teams)',
      subtitle: '5 Franchises • Fresh Battle',
      budget: '₹120.0 Cr',
      squad: '18–25 players',
      overseas: '8 maximum',
      description:
        'Fast lightning room capped to a maximum of 5 participants. Perfect for smaller friend circles where all players are bought live in the auction room.',
    },
  ];

  const auctionSteps = [
    {
      step: '1',
      title: 'Create or join a room',
      desc: 'Host a fresh auction room or join using a 6-character room code (e.g. CRICK-8J1V or HOTSPOT-4K2M). Choose your preferred franchise crest and colors.',
    },
    {
      step: '2',
      title: 'Claim franchises & fill bots',
      desc: 'Each participant selects one of the 10 franchises. If you have open spots, the host can tap "Fill Bots" to populate realistic AI bidders with distinct valuation models.',
    },
    {
      step: '3',
      title: 'Live paddle bidding & timer',
      desc: 'Players are presented one by one with star rating, role, and base price. Click "Place Bid" to raise the paddle. When the timer hits zero, the highest bidder secures the player.',
    },
    {
      step: '4',
      title: 'Roster & budget discipline',
      desc: 'Track your remaining purse and overseas player quota (max 8 in Mega Auction). Maintain enough remaining funds to satisfy mandatory minimum squad size requirements.',
    },
    {
      step: '5',
      title: 'Summary, ratings & squad cards',
      desc: 'When the auction concludes, inspect the final leaderboard, review squad ratings, and export high-resolution custom franchise squad cards to share with friends.',
    },
  ];

  const botFeatures = [
    {
      title: 'Smart Role & Tier Valuation Matrix',
      desc: 'Bots calculate maximum willingness-to-pay using player tier ratings, set multipliers (Marquee, International Finishers, Death Bowlers), and franchise squad composition needs.',
    },
    {
      title: 'Dynamic Minimum Slot Purse Protection',
      desc: 'The bot engine dynamically reserves mandatory minimum budget for each unfilled squad slot, preventing artificial bankruptcy and preserving cash for late uncapped rounds.',
    },
    {
      title: 'Human-Like Hesitation & Clutch Counter-Bids',
      desc: 'Bots introduce variable reaction delays (1.2s to 3.8s) and occasionally launch late clutch bids as the countdown clock approaches zero, replicating human auction room tension.',
    },
    {
      title: 'Overseas & Category Quota Compliance',
      desc: 'AI managers monitor strict 8-overseas maximum ceilings and prioritize balanced playing XI combinations (top-order, spin spine, pace battery, and wicketkeeper-batter).',
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] font-sans flex flex-col">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col lg:flex-row gap-10 lg:gap-16 items-start w-full flex-1">
        <aside className="hidden lg:block w-60 shrink-0 sticky top-24">
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">
            On this page
          </h3>
          <nav className="flex flex-col gap-2.5 border-l border-white/10">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={`text-sm text-left pl-4 -ml-[1px] border-l cursor-pointer ${
                  activeSection === s.id
                    ? 'border-[#D4AF37] text-white font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-white/30'
                } transition-colors`}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 max-w-3xl w-full pb-16">
          <div className="mb-10 border-b border-white/[0.08] pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#F5C451] text-[11px] font-semibold uppercase tracking-wider mb-3">
              <BookOpen size={13} />
              <span>IPL Mega Auction 2026 Manual</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white tracking-tight mb-3">
              Rulebook &amp; Gameplay Guide
            </h1>
            <p className="text-xs text-slate-400 mb-5">Official Regulations &amp; Playbooks</p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Master the mechanics, purse discipline, atomic bidding increments, franchise strategy archetypes, and autonomous AI engine that power the CrickAuction simulator.
            </p>
          </div>

          <details className="lg:hidden mb-8 border border-white/10 rounded-xl p-4 bg-[#0B1224]">
            <summary className="cursor-pointer text-sm font-semibold text-white">
              Jump to section
            </summary>
            <nav className="flex flex-col gap-2 mt-3 border-l border-white/10">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`text-sm text-left pl-3 -ml-[1px] border-l ${
                    activeSection === s.id
                      ? 'border-[#D4AF37] text-white'
                      : 'border-transparent text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </details>

          <div className="space-y-14">
            <section id="modes" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                1. Game modes
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Choose the auction format suited for your session length, group size, and tactical preferences.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gameModes.map((mode) => (
                  <div
                    key={mode.id}
                    className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224] flex flex-col justify-between"
                  >
                    <div>
                      <div className="mb-4">
                        <h3 className="font-bold text-white text-base">{mode.title}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{mode.subtitle}</p>
                      </div>

                      <div className="space-y-2 mb-4 text-xs font-mono">
                        <div className="flex justify-between border-b border-white/[0.06] pb-1">
                          <span className="text-slate-400">Purse</span>
                          <span className="text-[#F5C451] font-bold">{mode.budget}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/[0.06] pb-1">
                          <span className="text-slate-400">Squad</span>
                          <span className="text-white">{mode.squad}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/[0.06] pb-1">
                          <span className="text-slate-400">Overseas</span>
                          <span className="text-white">{mode.overseas}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{mode.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="how-to-play" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                2. How to play
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Step-by-step walkthrough of hosting, joining, paddle raising, and finalizing rosters.
              </p>

              <div className="space-y-3">
                {auctionSteps.map((s) => (
                  <div
                    key={s.step}
                    className="flex gap-4 items-start border border-white/[0.07] rounded-xl p-4 bg-[#0B1224]"
                  >
                    <div className="w-7 h-7 shrink-0 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 flex items-center justify-center text-xs font-mono font-bold text-[#F5C451] mt-0.5">
                      {s.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white mb-1">{s.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="hotspot" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                3. Offline &amp; Hotspot mode
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Host auctions anywhere without relying on cloud connection limits.
              </p>

              <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                <div className="flex items-center gap-2 mb-3 text-[#F5C451]">
                  <Wifi size={18} />
                  <h3 className="text-sm font-bold text-white">Zero-Cloud Local Synchronisation</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Hotspot Mode runs on an in-memory client engine and local network bridge. Devices connected to the same phone hotspot or local Wi-Fi router synchronize bidding events directly with sub-5ms latency.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/[0.07] text-xs">
                  <div className="p-3 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-bold text-white block mb-1">Step 1: Enable Hotspot</span>
                    <span className="text-slate-400">
                      Turn on personal hotspot on one phone or connect everyone to one Wi-Fi.
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-bold text-white block mb-1">Step 2: Host Room</span>
                    <span className="text-slate-400">
                      Select Hotspot Wi-Fi mode to generate a HOTSPOT-XXXX room code.
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-bold text-white block mb-1">Step 3: Join &amp; Draft</span>
                    <span className="text-slate-400">
                      Friends enter the code and bid together with zero cloud lag.
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section id="purse-rules" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                4. Purse rules &amp; bid tiers
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Rules mirror official IPL Mega Auction guidelines for salary caps, minimum squads, and paddle increments.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/25 text-[#F5C451] flex items-center justify-center mb-3">
                    <Coins size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">₹120.0 Cr Purse</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    Hard salary cap. Overspending early leaves franchises vulnerable during later uncapped rounds.
                  </p>
                  <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/[0.06] flex justify-between">
                    <span>Min: 18</span>
                    <span className="text-white font-bold">Max: 25</span>
                  </div>
                </div>

                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/25 text-blue-300 flex items-center justify-center mb-3">
                    <Users size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">8 Overseas Limit</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    International stars are strictly capped at 8 slots per squad and 4 in a playing XI.
                  </p>
                  <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/[0.06] flex justify-between">
                    <span>XI: Max 4</span>
                    <span className="text-white font-bold">Squad: Max 8</span>
                  </div>
                </div>

                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mb-3">
                    <TrendingUp size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Paddle Increments</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    Bidding increments scale dynamically once a player reaches ₹5.00 Cr.
                  </p>
                  <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/[0.06] flex justify-between">
                    <span>&lt; ₹5 Cr: +₹20L</span>
                    <span className="text-white font-bold">≥ ₹5 Cr: +₹25L</span>
                  </div>
                </div>
              </div>
            </section>

            <section id="playbooks" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                5. Franchise bidding playbooks
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Proven team construction archetypes utilized by championship analysts.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STRATEGY_PLAYBOOKS.map((strat, i) => (
                  <div
                    key={i}
                    className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224] flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase text-[#F5C451] tracking-wider block mb-1">
                        {strat.tag}
                      </span>
                      <h3 className="text-sm font-bold text-white mb-0.5">{strat.title}</h3>
                      <p className="text-[11px] text-slate-400 font-mono mb-3">{strat.teams}</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{strat.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Allocation</span>
                      <span className="text-emerald-400 font-bold">{strat.stat}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="bots" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                6. Autonomous AI bot engine
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                When friends are unavailable, our proprietary bot algorithms step in with distinct bidding personas.
              </p>

              <div className="space-y-4">
                {botFeatures.map((f) => (
                  <div key={f.title} className="border-l-2 border-[#D4AF37] pl-4 py-1">
                    <h3 className="text-sm font-semibold text-white mb-1">{f.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="faq" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                7. Frequently asked questions
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Everything you need to know regarding auction rules, bots, and costs.
              </p>

              <div className="border-t border-white/[0.08]">
                {FAQS.map((faq, idx) => (
                  <div key={idx} className="border-b border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full py-4 flex items-center justify-between text-left hover:text-white transition-colors text-slate-200 cursor-pointer"
                    >
                      <span className="text-sm font-medium pr-4">{faq.q}</span>
                      <ChevronDown
                        size={16}
                        className={`text-slate-500 transition-transform duration-200 shrink-0 ${
                          openFaq === idx ? 'rotate-180 text-[#F5C451]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {openFaq === idx && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-4 text-xs sm:text-sm text-slate-400 leading-relaxed">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default GameGuide;
