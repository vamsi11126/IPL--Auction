import React from 'react';
import { TEAMS } from '../data/teams';
import { Gavel, Users, Bot, Coins, Zap, Trophy } from 'lucide-react';

export default function AuctionActivityFeed({ activeCount = 0 }) {
  const displayCount = Math.max(Number(activeCount) || 0, 1);

  const features = [
    {
      icon: Users,
      title: 'Real-Time Multiplayer',
      desc: 'Bid live with friends online or over local Wi-Fi hotspot with instant sync.',
      tag: 'Live Sync',
    },
    {
      icon: Bot,
      title: 'Smart AI Managers',
      desc: 'Playing solo? Fill empty tables with autonomous AI bots that bid strategically.',
      tag: 'Solo & Co-op',
    },
    {
      icon: Coins,
      title: 'Authentic IPL Purse & Quotas',
      desc: 'Manage ₹120 Cr budgets, enforce overseas limits (8 max), and fill mandatory roles.',
      tag: 'Official Rules',
    },
    {
      icon: Gavel,
      title: 'Host Auctioneer Desk',
      desc: 'Take the gavel with sound effects, audio calls, bid timers, and sold confirmations.',
      tag: 'Host Controls',
    },
  ];

  const steps = [
    { num: '01', title: 'Create or Join', desc: 'Spin up a private room or enter a 6-character code.' },
    { num: '02', title: 'Pick Franchise', desc: 'Select CSK, MI, RCB, or any of the 10 IPL teams.' },
    { num: '03', title: 'Bid & Conquer', desc: 'Outbid rivals in real-time to build your dream squad.' },
  ];

  return (
    <div className="flex flex-col justify-between h-full space-y-5">
      <div className="flex flex-col flex-shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5C451]">
              <Trophy size={16} />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold uppercase text-white tracking-wide leading-none">
                IPL Auction Arena
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Multiplayer Cricket Auction Simulator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-semibold flex-shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>
              {displayCount} Active {displayCount === 1 ? 'Hub' : 'Hubs'}
            </span>
          </div>
        </div>

        <div className="w-full h-px bg-white/[0.07] my-4" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-[#060B19]/60 border border-white/[0.07] hover:border-[#D4AF37]/30 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-[#101A33] border border-white/10 flex items-center justify-center text-[#F5C451]">
                    <Icon size={14} />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/10 text-slate-400">
                    {f.tag}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white mb-1">{f.title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3.5 rounded-xl bg-[#060B19]/60 border border-white/[0.08]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Zap size={12} className="text-[#F5C451]" /> How to Play in 3 Steps
          </span>
          <span className="text-[10px] text-slate-500">No Setup Required</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((s) => (
            <div
              key={s.num}
              className="bg-[#0B1224] border border-white/[0.06] rounded-lg p-2.5 flex flex-col"
            >
              <span className="text-[10px] font-bold text-[#F5C451] font-mono mb-0.5">
                {s.num}
              </span>
              <span className="text-xs font-bold text-white leading-tight">{s.title}</span>
              <span className="text-[10px] text-slate-400 leading-tight mt-1 hidden sm:block">
                {s.desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex-shrink-0">
          10 Franchises
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 scrollbar-none">
          {TEAMS.map((team) => (
            <div
              key={team.id}
              title={team.name}
              className="w-7 h-7 rounded-lg bg-[#0B1224] border border-white/10 flex items-center justify-center p-1 hover:border-[#D4AF37]/40 transition-colors flex-shrink-0"
            >
              <img
                src={team.logo}
                alt={team.id}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
