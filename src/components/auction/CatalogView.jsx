import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { formatCrores } from '../../lib/auctionDisplay';

const CatalogView = ({ playerCategories, activeOverlayTab, setActiveOverlayTab }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPlayers = useMemo(() => {
    let players = [];
    if (activeOverlayTab === 'upcoming') players = playerCategories.upcoming;
    else if (activeOverlayTab === 'sold') players = playerCategories.sold;
    else if (activeOverlayTab === 'unsold') players = playerCategories.unsold;
    else if (activeOverlayTab === 'leaderboard') {
      players = [...playerCategories.sold].sort((a, b) => (b.bid || 0) - (a.bid || 0));
    }

    const q = searchQuery.toLowerCase().trim();
    if (!q) return players;

    return players.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.role?.toLowerCase().includes(q) ||
        p.country?.toLowerCase().includes(q) ||
        (p.set || '').toLowerCase().includes(q)
    );
  }, [activeOverlayTab, playerCategories, searchQuery]);

  const groupedUpcomingPlayers = useMemo(() => {
    if (activeOverlayTab !== 'upcoming') return null;
    const groups = {};
    filteredPlayers.forEach((p) => {
      const setName = p.set || 'General Pool';
      if (!groups[setName]) groups[setName] = [];
      groups[setName].push(p);
    });
    return groups;
  }, [activeOverlayTab, filteredPlayers]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar w-full max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#0B1224] border border-white/[0.08] rounded-xl w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'sold', label: 'Sold' },
            { id: 'unsold', label: 'Unsold' },
            { id: 'leaderboard', label: 'Top Buys' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveOverlayTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                activeOverlayTab === tab.id
                  ? 'bg-[#D4AF37] text-[#060B19]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search player, role, set..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0B1224] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {filteredPlayers.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-white/10 rounded-2xl bg-[#0B1224]/50">
          <h4 className="text-sm font-bold text-slate-300 mb-1">
            No {activeOverlayTab} players found
          </h4>
          <p className="text-xs text-slate-500">Try adjusting your search or filter tab.</p>
        </div>
      ) : activeOverlayTab === 'upcoming' ? (
        <div className="space-y-8">
          {Object.entries(groupedUpcomingPlayers || {}).map(([setName, players]) => (
            <div key={setName} className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#F5C451] bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-3 py-1 rounded-full">
                  {setName}
                </span>
                <div className="h-px flex-1 bg-white/[0.07]" />
                <span className="text-xs text-slate-500 font-mono">{players.length}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#0B1224] border border-white/[0.07] hover:border-[#D4AF37]/30 p-3 rounded-xl transition-all flex flex-col justify-between"
                  >
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-lg bg-[#060B19] mx-auto mb-2 overflow-hidden flex items-center justify-center p-1">
                        <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                      </div>
                      <h5 className="text-xs font-bold text-white truncate">{p.name}</h5>
                      <span className="text-[10px] text-slate-400">{p.role}</span>
                    </div>
                    <div className="bg-[#060B19] rounded-lg py-1 px-2 text-center mt-2 border border-white/[0.05]">
                      <span className="font-mono text-[11px] font-bold text-[#F5C451] tabular-nums">
                        ₹{formatCrores(p.basePrice)} Cr
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredPlayers.map((p, idx) => (
            <div
              key={p.id}
              className="bg-[#0B1224] border border-white/[0.07] hover:border-[#D4AF37]/30 p-3 rounded-xl transition-all flex flex-col justify-between relative overflow-hidden"
            >
              {activeOverlayTab === 'leaderboard' && (
                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5C451] font-mono font-bold text-[10px] flex items-center justify-center">
                  #{idx + 1}
                </div>
              )}
              <div className="text-center">
                <div className="w-16 h-16 rounded-lg bg-[#060B19] mx-auto mb-2 overflow-hidden flex items-center justify-center p-1">
                  <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                </div>
                <h5 className="text-xs font-bold text-white truncate">{p.name}</h5>
                <span className="text-[10px] text-slate-400">
                  {p.role} • {p.country}
                </span>
              </div>
              <div className="bg-[#060B19] rounded-lg py-1 px-2 text-center mt-2 border border-white/[0.05]">
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums ${
                    activeOverlayTab === 'sold' || activeOverlayTab === 'leaderboard'
                      ? 'text-emerald-400'
                      : 'text-red-400'
                  }`}
                >
                  ₹
                  {formatCrores(
                    activeOverlayTab === 'sold' || activeOverlayTab === 'leaderboard'
                      ? p.bid
                      : p.basePrice
                  )}{' '}
                  Cr
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CatalogView;
