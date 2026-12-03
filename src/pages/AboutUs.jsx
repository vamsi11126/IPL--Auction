import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Brain,
  Radio,
  Users,
  Award,
  ExternalLink,
  Code2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { buildBreadcrumbSchema, buildCanonicalUrl } from '../lib/seo';

const ABOUT_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      url: buildCanonicalUrl('/about'),
      name: 'About Us | CrickAuction — The Premier IPL Auction Simulator',
      inLanguage: 'en',
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About CrickAuction', path: '/about' },
    ]),
  ],
};

const AboutUs = () => {
  useDocumentTitle(
    'About Us | CrickAuction — The Premier IPL Auction Simulator',
    'Learn about CrickAuction, our platform mission, AI bot valuation engine, local hotspot technology, and engineering standards.',
    false,
    { canonicalPath: '/about', schema: ABOUT_SCHEMA }
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeSection, setActiveSection] = useState('mission');

  const sections = [
    { id: 'mission', label: '1. Mission & Philosophy' },
    { id: 'architecture', label: '2. Simulation Architecture' },
    { id: 'hotspot', label: '3. Zero-Cloud Engineering' },
    { id: 'roster-rules', label: '4. Purse & Roster Integrity' },
    { id: 'creator', label: '5. Creator & Standards' },
    { id: 'disclaimer', label: '6. Non-Affiliation Disclaimer' },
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
              <Award size={13} />
              <span>Platform Overview &amp; Engineering</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white tracking-tight mb-3">
              About CrickAuction
            </h1>
            <p className="text-xs text-slate-400 mb-5">Platform Philosophy &amp; Architecture</p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              CrickAuction is an advanced, real-time multiplayer cricket simulation platform crafted to recreate the strategic tension, purse management, and paddle battles of the official Indian Premier League (IPL) Mega Auction.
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
            <section id="mission" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                1. Mission &amp; Philosophy
              </h2>
              <p className="text-sm text-slate-400 mb-5">
                Why we built CrickAuction and how it bridges passive viewing and tactical roster construction.
              </p>

              <div className="border border-white/[0.08] rounded-xl p-6 bg-[#0B1224] space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Every year, millions of cricket enthusiasts worldwide watch team owners and analysts commit hundreds of crores at the IPL Mega Auction table. While fantasy leagues focus only on match points, the true foundation of every championship franchise is built in the auction hall—through purse discipline, smart scouting, role balancing, and bidding composure under time pressure.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  CrickAuction was founded to make this tactical auction masterclass accessible to everyone. Whether hosting a league with friends or competing solo against autonomous AI managers, the simulator delivers realistic bidding dynamics and instant feedback.
                </p>
              </div>
            </section>

            <section id="architecture" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                2. Simulation Architecture
              </h2>
              <p className="text-sm text-slate-400 mb-5">
                Multi-server realtime state distribution, sub-second bid resolution, and AI valuation mechanics.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/25 text-[#F5C451] flex items-center justify-center mb-3">
                    <Brain size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Autonomous AI Valuation</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Bots evaluate base prices, role multipliers, squad balance, and available purse capacity with realistic hesitation and clutch bidding.
                  </p>
                </div>

                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/25 text-blue-300 flex items-center justify-center mb-3">
                    <Radio size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Multi-Region Redundancy</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    State synchronization distributes bids across Firebase instances, PostgreSQL APIs, and Supabase Realtime channels.
                  </p>
                </div>

                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mb-3">
                    <ShieldCheck size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Deterministic Clock Offsets</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Time drift calibration guarantees that all 10 participants observe synchronized countdown intervals.
                  </p>
                </div>

                <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/25 text-[#F5C451] flex items-center justify-center mb-3">
                    <Users size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Optimistic UI Reconciliation</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Immediate visual feedback on paddle clicks with authoritative background confirmation keeps gameplay crisp.
                  </p>
                </div>
              </div>
            </section>

            <section id="hotspot" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                3. Zero-Cloud Engineering
              </h2>
              <p className="text-sm text-slate-400 mb-5">
                Offline Hotspot mode delivers local-area network gaming without cloud limits.
              </p>

              <div className="border border-white/[0.08] rounded-xl p-6 bg-[#0B1224] space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  To eliminate cloud rate bottlenecks, CrickAuction includes an in-memory local network engine. By connecting to a shared mobile hotspot or local Wi-Fi router, participants synchronize state with sub-5ms latency and zero mobile data consumed.
                </p>
              </div>
            </section>

            <section id="roster-rules" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                4. Purse &amp; Roster Integrity
              </h2>
              <p className="text-sm text-slate-400 mb-5">
                Accurate mathematical compliance with official tournament guidelines.
              </p>

              <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-mono text-[10px] text-slate-400 uppercase block mb-1">
                      Salary Cap
                    </span>
                    <span className="text-sm font-bold text-white block">₹120.00 Crore</span>
                    <span className="text-slate-400 text-[11px] mt-1 block">
                      Scaled in sprint modes
                    </span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-mono text-[10px] text-slate-400 uppercase block mb-1">
                      Squad Range
                    </span>
                    <span className="text-sm font-bold text-white block">18 – 25 Players</span>
                    <span className="text-slate-400 text-[11px] mt-1 block">
                      Max 8 overseas slots
                    </span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#060B19]/70 border border-white/[0.06]">
                    <span className="font-mono text-[10px] text-slate-400 uppercase block mb-1">
                      Increments
                    </span>
                    <span className="text-sm font-bold text-white block">+₹20L / +₹25L</span>
                    <span className="text-slate-400 text-[11px] mt-1 block">
                      Steps up past ₹5.00 Cr
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section id="creator" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                5. Creator &amp; Standards
              </h2>
              <p className="text-sm text-slate-400 mb-5">
                The developer and engineering philosophy behind the project.
              </p>

              <div className="border border-white/[0.08] rounded-xl p-6 bg-[#0B1224] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#F5C451] uppercase tracking-wider mb-2">
                    <Code2 size={14} />
                    <span>Concept Architect</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Shaurya Upadhyay</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
                    Software engineer and cricket simulation architect. CrickAuction is built with continuous roster updates and performance profiling for cricket fans worldwide.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto shrink-0">
                  <a
                    href="https://ershaurya.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#101A33] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Portfolio</span>
                    <ExternalLink size={12} />
                  </a>
                  <a
                    href="https://github.com/shaurya-upadhyay/ipl-auction"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-xs font-bold text-[#060B19] transition-colors flex items-center justify-center gap-2"
                  >
                    <span>GitHub</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </section>

            <section id="disclaimer" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white mb-2">
                6. Non-Affiliation Disclaimer
              </h2>
              <div className="border border-white/[0.08] rounded-xl p-5 bg-[#0B1224] text-xs text-slate-400 leading-relaxed space-y-2">
                <p>
                  CrickAuction is an independent fan-created simulation project developed strictly for educational and entertainment purposes. CrickAuction is not affiliated with, endorsed by, or sponsored by the Board of Control for Cricket in India (BCCI), the Indian Premier League (IPL), or any participating franchise.
                </p>
                <p>
                  All franchise trademarks, team names, logos, player names, and associated likenesses remain the sole intellectual property of their respective rights holders.
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default AboutUs;
