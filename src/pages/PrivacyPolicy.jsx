import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { buildBreadcrumbSchema, buildCanonicalUrl } from '../lib/seo';

const PRIVACY_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      url: buildCanonicalUrl('/privacy'),
      name: 'Privacy Policy | CrickAuction',
      inLanguage: 'en',
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ]),
  ],
};

const PrivacyPolicy = () => {
  useDocumentTitle(
    'Privacy Policy | CrickAuction',
    'Privacy Policy for CrickAuction.',
    false,
    { canonicalPath: '/privacy', schema: PRIVACY_SCHEMA }
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeSection, setActiveSection] = useState('info-collect');

  const sections = [
    { id: 'info-collect', label: '1. Information we collect' },
    { id: 'how-use', label: '2. How we use information' },
    { id: 'auth', label: '3. Authentication' },
    { id: 'auction-data', label: '4. Auction and room data' },
    { id: 'analytics', label: '5. Analytics and diagnostics' },
    { id: 'storage', label: '6. Data storage and retention' },
    { id: 'third-party', label: '7. Third-party services' },
    { id: 'choices', label: '8. Your choices' },
    { id: 'children', label: "9. Children's privacy" },
    { id: 'changes', label: '10. Changes to this policy' },
    { id: 'contact', label: '11. Contact' },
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
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-400 mb-5">Last updated: October 2, 2026</p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              This policy explains what information CrickAuction collects, how it is used, and which third-party services are involved. We aim to collect only the minimal data necessary to provide a real-time multiplayer auction experience.
            </p>
          </div>

          <div className="space-y-10 text-sm sm:text-base text-slate-300 leading-relaxed">
            <section id="info-collect" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">1. Information we collect</h2>
              <p className="mb-3">When you use CrickAuction, we collect the following information:</p>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li><strong className="text-slate-200">Account information:</strong> If you sign in with Google, we collect your display name, email address, and profile picture URL.</li>
                <li><strong className="text-slate-200">Auction data:</strong> We store the state of the auction rooms you create or join, including team configurations, bids, and chat messages.</li>
                <li><strong className="text-slate-200">Device information:</strong> We may collect non-personally identifiable information such as browser type, screen resolution, and operating system for diagnostic purposes.</li>
              </ul>
            </section>

            <section id="how-use" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">2. How we use information</h2>
              <p className="mb-3">We use the information we collect to:</p>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li>Synchronize state across connected clients in real-time.</li>
                <li>Maintain user sessions and authentication.</li>
                <li>Identify and troubleshoot bugs or performance issues.</li>
                <li>Improve the overall user experience and stability of the platform.</li>
              </ul>
            </section>

            <section id="auth" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">3. Authentication</h2>
              <p className="text-slate-400">
                We use Firebase Authentication (via Google OAuth 2.0) to handle user sign-in. CrickAuction never receives, processes, or stores your Google password. Your authentication token is managed entirely by Firebase and your browser.
              </p>
            </section>

            <section id="auction-data" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">4. Auction and room data</h2>
              <p className="text-slate-400">
                Auction rooms, bids, rosters, and associated configurations are stored in the Firebase Realtime Database and PostgreSQL. This data is retained to allow users to resume interrupted auctions and review past auction results. We do not use this data for any marketing or advertising purposes.
              </p>
            </section>

            <section id="analytics" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">5. Analytics and diagnostics</h2>
              <p className="text-slate-400">
                We may use privacy-respecting analytics tools to understand how the platform is used. These tools do not track you across other websites and do not sell your data.
              </p>
            </section>

            <section id="storage" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">6. Data storage and retention</h2>
              <p className="text-slate-400 mb-3">
                Your data is stored securely on cloud infrastructure. We retain your account data and auction history for as long as your account is active. Non-active auction rooms may be periodically purged to minimize our storage footprint.
              </p>
              <p className="text-slate-400">
                Certain application preferences, such as volume level and active room IDs, are stored locally on your device using <code>localStorage</code>.
              </p>
            </section>

            <section id="third-party" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">7. Third-party services</h2>
              <p className="text-slate-400">
                CrickAuction integrates with Firebase (Google) for authentication, real-time database, and hosting, as well as Supabase Realtime for hotspot broadcast channels.
              </p>
            </section>

            <section id="choices" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">8. Your choices</h2>
              <p className="text-slate-400">
                You have the right to request the deletion of your account and associated data. You can also revoke CrickAuction&apos;s access to your Google account via your Google Account permissions dashboard.
              </p>
            </section>

            <section id="children" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">9. Children&apos;s privacy</h2>
              <p className="text-slate-400">
                CrickAuction is not directed at children under the age of 13. We do not knowingly collect personal information from children.
              </p>
            </section>

            <section id="changes" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">10. Changes to this policy</h2>
              <p className="text-slate-400">
                We may update this Privacy Policy from time to time by posting the new policy on this page and updating the date at the top.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-white mb-3">11. Contact</h2>
              <p className="text-slate-400">
                If you have questions about this Privacy Policy, please reach out via the feedback form on the home page.
              </p>
            </section>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
