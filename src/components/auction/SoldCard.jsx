import React, { useRef } from 'react';
import { toPng } from 'html-to-image';
import { Download } from 'lucide-react';
import { IPL_PLAYERS } from '../../data/players';
import { TEAMS } from '../../data/teams';
import { TEAM_SLOGANS } from '../../data/slogans';
import { formatCrores } from '../../lib/auctionDisplay';

const SoldCard = ({ msg }) => {
  const cardRef = useRef(null);
  const player = IPL_PLAYERS.find((p) => p.id === msg?.metadata?.playerId);
  const team = TEAMS.find((t) => t.id === msg?.metadata?.teamId);
  const slogan = TEAM_SLOGANS[msg?.metadata?.teamId] || { slogan: 'IPL 2026!', hashtag: '#IPL' };

  const handleSave = async () => {
    if (!cardRef.current || !player) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: false,
        pixelRatio: 2,
        skipFonts: true,
        imagePlaceholder:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
      });
      const link = document.createElement('a');
      link.download = `${player.name}_Sold.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error saving image:', err);
    }
  };

  return (
    <div className="space-y-2 mb-4">
      <div
        ref={cardRef}
        className="relative w-full min-h-[360px] max-h-[440px] aspect-[4/5] rounded-2xl overflow-hidden bg-[#060B19] border border-white/10 shadow-2xl"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: team?.hex
              ? `radial-gradient(circle at top, ${team.hex}40, #060B19 75%)`
              : 'radial-gradient(circle at top, rgba(212,175,55,0.25), #060B19 75%)',
          }}
        />

        <div className="relative h-full flex flex-col p-5 z-10 justify-between">
          <div className="flex justify-between items-start">
            <div className="w-11 h-11 bg-[#0B1224]/90 rounded-xl p-1.5 border border-white/10">
              <img
                src={team?.logo}
                alt={`${team?.name || 'Franchise'} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#F5C451]">
                IPL Auction
              </p>
              <p className="text-[11px] text-slate-400">Sold to</p>
              <p className="text-xs font-bold text-white">{msg?.metadata?.buyerName}</p>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center items-center py-3">
            <div className="relative w-32 h-32">
              <img
                src={player?.image}
                className="relative w-full h-full object-contain z-10"
                alt={player?.name || 'Sold Player'}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    'https://api.dicebear.com/7.x/initials/svg?seed=' +
                    encodeURIComponent(player?.name || 'Player');
                }}
              />
            </div>
            <div className="text-center mt-3">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white">
                {player?.name}
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {player?.role} • {player?.country}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-center text-xs font-bold italic uppercase tracking-wider text-[#F5C451]">
              #{slogan.slogan}
            </p>
            <div className="bg-[#0B1224]/90 border border-[#D4AF37]/30 p-3 rounded-xl text-center">
              <p className="font-mono text-2xl font-bold text-white tabular-nums">
                ₹{formatCrores(msg?.metadata?.bid)} Cr
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full flex items-center justify-center gap-2 bg-[#101A33] hover:bg-white/10 py-2.5 rounded-xl text-xs font-semibold transition-colors border border-white/10 text-slate-300 hover:text-white cursor-pointer"
      >
        <Download size={14} /> Save Player Card
      </button>
    </div>
  );
};

export default SoldCard;
