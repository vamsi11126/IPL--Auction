import React from 'react';

export default function ServerSwitcher({ servers, value, onChange, className = '' }) {
  if (!servers || servers.length < 2) return null;

  return (
    <div
      role="group"
      aria-label="Auction server"
      className={`inline-flex items-center gap-0.5 rounded-xl border border-white/10 bg-[#0B1224] p-1 ${className}`}
    >
      {servers.map((server) => {
        const active = server.id === value;
        return (
          <button
            key={server.id}
            type="button"
            onClick={() => onChange?.(server.id)}
            aria-pressed={active}
            title={server.description}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-[#D4AF37]/15 text-[#F5C451] border border-[#D4AF37]/30'
                : 'border border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>{server.label}</span>
          </button>
        );
      })}
    </div>
  );
}
