import React, { useState } from 'react';
import { History, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TextChat from '../TextChat';
import SoldCard from './SoldCard';

const WarRoomView = ({ messages, roomId }) => {
  const [subTab, setSubTab] = useState('activity');

  const logMessages = [
    ...messages
      .filter((m) => m.type === 'log' || m.type === 'sold_card')
      .filter((m) => !m.text?.includes('New bid:')),
  ].reverse();

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden w-full max-w-4xl mx-auto p-3 sm:p-6">
      <div className="flex items-center justify-center p-1 bg-[#0B1224] border border-white/[0.08] rounded-xl mb-4 shrink-0 max-w-sm mx-auto w-full">
        <button
          onClick={() => setSubTab('activity')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === 'activity' ? 'bg-[#D4AF37] text-[#060B19]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History size={14} />
          <span>Activity Feed</span>
        </button>
        <button
          onClick={() => setSubTab('chat')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === 'chat' ? 'bg-[#D4AF37] text-[#060B19]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageSquare size={14} />
          <span>Franchise Chat</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 bg-[#0B1224] border border-white/[0.08] rounded-2xl overflow-hidden flex flex-col p-3 sm:p-4">
        <AnimatePresence mode="wait">
          {subTab === 'activity' ? (
            <motion.div
              key="activity-feed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 overflow-y-auto custom-scrollbar space-y-3"
            >
              {logMessages.map((msg, index) => {
                if (msg.type === 'sold_card') {
                  return (
                    <div key={`log-${msg.id || index}`} className="py-1">
                      <SoldCard msg={msg} />
                    </div>
                  );
                }

                const text = msg.text || '';
                let displayText = text;
                if (text.includes('PAUSED')) displayText = 'Auction paused by host';
                else if (text.includes('RESUMED')) displayText = 'Auction resumed by host';
                else if (text.endsWith('UNSOLD')) {
                  displayText = `${text.replace('UNSOLD', '').trim()} went unsold`;
                } else if (text.includes('started')) {
                  displayText = 'Auction started';
                }

                return (
                  <div
                    key={`log-${msg.id || index}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#060B19]/60 border border-white/[0.06]"
                  >
                    <div className="w-2 h-2 rounded-full bg-[#D4AF37] shrink-0" />
                    <p className="text-xs font-medium text-slate-200 leading-relaxed flex-1">
                      {displayText}
                    </p>
                  </div>
                );
              })}

              {logMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center py-20 text-slate-500">
                  <History size={28} className="mb-2 opacity-40" />
                  <span className="text-xs font-medium">No auction events yet</span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="chat-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 h-full flex flex-col min-h-0"
            >
              <TextChat roomId={roomId} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WarRoomView;
