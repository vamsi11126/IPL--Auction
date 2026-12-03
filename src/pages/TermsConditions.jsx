import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { buildBreadcrumbSchema, buildCanonicalUrl } from '../lib/seo';

const TERMS_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      url: buildCanonicalUrl('/terms'),
      name: 'Terms of Service | CrickAuction',
      inLanguage: 'en',
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Terms of Service', path: '/terms' },
    ]),
  ],
};

const TermsConditions = () => {
  useDocumentTitle(
    'Terms of Service | CrickAuction',
    'Terms of Service for CrickAuction.',
    false,
    { canonicalPath: '/terms', schema: TERMS_SCHEMA }
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeSection, setActiveSection] = useState('about');

  const sections = [
    { id: 'about', label: '1. About CrickAuction' },
    { id: 'acceptance', label: '2. Acceptance of these terms' },
    { id: 'virtual', label: '3. Virtual currency and mechanics' },
    { id: 'conduct', label: '4. User conduct' },
    { id: 'affiliation', label: '5. Fan-made / non-affiliation notice' },
    { id: 'ip', label: '6. Intellectual property' },
    { id: 'third-party', label: '7. Third-party services' },
    { id: 'availability', label: '8. Availability of the service' },
    { id: 'changes-service', label: '9. Changes to the service' },
    { id: 'liability', label: '10. Limitation of liability' },
    { id: 'changes-terms', label: '11. Changes to these terms' },
    { id: 'contact', label: '12. Contact' },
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
          <details className="lg:hidden mb-6 border border-white/10 rounded-xl p-4 bg-[#0B1224]">
            <summary className="cursor-pointer text-sm font-semibold text-white">On this page</summary>
            <nav className="flex flex-col gap-2 mt-3 border-l border-white/10">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`text-sm text-left pl-3 -ml-[1px] border-l ${
                    activeSection === s.id
                      ? 'border-[#D4AF37] text-white'
                      : 'border-transparent text-slate-400'
                  } transition-colors`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </details>

          <div className="mb-10 border-b border-white/[0.08] pb-8">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white tracking-tight mb-3">
              Terms of Service
            </h1>
            <p className="text-xs text-slate-400 mb-5">Last updated: October 2, 2026</p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              These Terms of Service govern your use of CrickAuction. By accessing or using the platform, you agree to be bound by these terms.
            </p>
          </div>

          <div className="space-y-10 text-sm sm:text-base text-slate-300 leading-relaxed">
            <section id="about" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">1. About CrickAuction</h2>
              <p className="text-slate-400">
                CrickAuction is a real-time multiplayer web application that simulates the Indian Premier League (IPL) mega auction experience. It provides users with a virtual environment to manage a purse, bid on players, and construct simulated cricket squads.
              </p>
            </section>

            <section id="acceptance" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">2. Acceptance of these terms</h2>
              <p className="text-slate-400">
                By creating an account, hosting an auction room, or joining a room via a lobby code, you confirm that you have read, understood, and agreed to these Terms of Service.
              </p>
            </section>

            <section id="virtual" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">
                3. Virtual currency and game mechanics
              </h2>
              <p className="text-slate-400 mb-3">
                All monetary values, player prices, and team budgets (such as ₹120 Crore) represented within CrickAuction are{' '}
                <strong className="text-slate-200">strictly virtual points</strong> used solely for the simulation game.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li>No real money is deposited, wagered, earned, or paid out under any circumstances.</li>
                <li>Virtual budgets have no real-world value and cannot be exchanged or redeemed.</li>
                <li>CrickAuction is not a gambling, betting, or real-money fantasy platform.</li>
              </ul>
            </section>

            <section id="conduct" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">4. User conduct</h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li>Do not use automated scripts or extensions to manipulate timers or bidding.</li>
                <li>Do not attempt to disrupt or overload database or API endpoints.</li>
                <li>Do not use offensive or abusive language in usernames or chat messages.</li>
              </ul>
            </section>

            <section id="affiliation" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">
                5. Fan-made / non-affiliation notice
              </h2>
              <p className="text-slate-400">
                CrickAuction is an unofficial, non-commercial fan project created for entertainment and strategy practice. We are not affiliated with, endorsed by, or associated with BCCI, IPL, or any official franchise team.
              </p>
            </section>

            <section id="ip" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">6. Intellectual property</h2>
              <p className="text-slate-400">
                All team names, player names, logos, and trademarks displayed belong to their respective owners. Their use falls under fair use for non-commercial entertainment purposes.
              </p>
            </section>

            <section id="third-party" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">7. Third-party services</h2>
              <p className="text-slate-400">
                CrickAuction relies on third-party infrastructure (such as Google Firebase and Supabase) for hosting, authentication, and real-time sync.
              </p>
            </section>

            <section id="availability" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">8. Availability of the service</h2>
              <p className="text-slate-400">
                CrickAuction is provided &quot;as is&quot; and &quot;as available.&quot; Scheduled maintenance or unexpected outages may occur.
              </p>
            </section>

            <section id="changes-service" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">9. Changes to the service</h2>
              <p className="text-slate-400">
                We reserve the right to modify, suspend, or discontinue any part of the service at any time without prior notice.
              </p>
            </section>

            <section id="liability" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">10. Limitation of liability</h2>
              <p className="text-slate-400">
                To the maximum extent permitted by law, CrickAuction and its developers shall not be liable for any indirect, incidental, or consequential damages arising out of your use of the platform.
              </p>
            </section>

            <section id="changes-terms" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">11. Changes to these terms</h2>
              <p className="text-slate-400">
                We may update these Terms of Service periodically. Continued use of the platform implies acceptance of the updated terms.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">12. Contact</h2>
              <p className="text-slate-400">
                If you have questions regarding these Terms of Service, please reach out via the feedback form on the home page.
              </p>
            </section>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default TermsConditions;
