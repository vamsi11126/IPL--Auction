import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuction } from '../contexts/AuctionContext';
import { useAuth } from '../contexts/AuthContext';
import { Send, MessageSquare, ChevronUp, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { shouldStickToBottom } from '../lib/auctionDisplay';

const GIPHY_API_KEY = import.meta.env.VITE_GIPHY_API_KEY;

const TextChat = ({ roomId, isCollapsed, onToggleCollapse }) => {
  const { messages, sendMessage } = useAuction();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [chatError, setChatError] = useState('');
  const [gifError, setGifError] = useState('');
  const scrollContainerRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const lastScrollTopRef = useRef(0);

  const chatMessages = messages.filter((m) => m.type === 'text' || m.type === 'gif' || !m.type);
  const lastMessageId = chatMessages[chatMessages.length - 1]?.id;

  const scrollToBottom = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (isCollapsed) return undefined;
    const el = scrollContainerRef.current;
    if (!el) return undefined;

    const raf = requestAnimationFrame(() => {
      if (stickToBottomRef.current) {
        scrollToBottom();
      } else {
        el.scrollTop = lastScrollTopRef.current;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [lastMessageId, isCollapsed, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    lastScrollTopRef.current = el.scrollTop;
    stickToBottomRef.current = shouldStickToBottom(el.scrollHeight, el.scrollTop, el.clientHeight);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !roomId) return;

    try {
      await sendMessage(roomId, text.trim(), 'text');
      setText('');
      setChatError('');
      stickToBottomRef.current = true;
    } catch (err) {
      console.error('[chat] Failed to send message', err);
      setChatError('Message could not be sent. Please try again.');
    }
  };

  const [showGifPicker, setShowGifPicker] = useState(false);
  const [gifSearchQuery, setGifSearchQuery] = useState('');
  const [searchedGifs, setSearchedGifs] = useState([]);
  const [isSearchingGifs, setIsSearchingGifs] = useState(false);

  const fetchGifs = useCallback(async (query = '') => {
    setIsSearchingGifs(true);
    setGifError('');
    try {
      const url = query.trim()
        ? `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(query.trim())}&limit=16&rating=g`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_API_KEY}&limit=16&rating=g`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Giphy request failed with status ${res.status}`);
      const json = await res.json();
      if (json && json.data) {
        setSearchedGifs(
          json.data.map((item) => ({
            id: item.id,
            name: item.title || 'GIF',
            url: item.images?.fixed_height?.url || item.images?.original?.url,
          }))
        );
      } else {
        setSearchedGifs([]);
      }
    } catch (err) {
      console.error('[chat] Failed to load GIFs', err);
      setSearchedGifs([]);
      setGifError('Could not load GIFs right now.');
    } finally {
      setIsSearchingGifs(false);
    }
  }, []);

  const handleSearchGifs = async (e) => {
    if (e) e.preventDefault();
    await fetchGifs(gifSearchQuery);
  };

  useEffect(() => {
    if (showGifPicker) {
      fetchGifs('');
    }
  }, [showGifPicker, fetchGifs]);

  return (
    <div className="relative flex flex-col h-full bg-transparent w-full">
      {onToggleCollapse && (
        <div className="p-3 border-b border-white/[0.06] flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand Chat' : 'Collapse Chat'}
          >
            {isCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      )}

      {!isCollapsed && (
        <>
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar flex flex-col min-h-0"
          >
            {chatMessages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center my-auto">
                <MessageSquare size={24} className="mb-2 opacity-40" />
                <p className="text-xs font-semibold text-slate-400">No messages yet</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Start the table banter</p>
              </div>
            ) : (
              chatMessages.map((msg, index) => {
                const isMe = msg.userId === user?.uid;
                const isGif =
                  msg.type === 'gif' || (msg.text?.startsWith('http') && msg.text?.includes('.gif'));

                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${isMe ? 'items-end ml-auto' : 'items-start mr-auto'} max-w-[85%]`}
                  >
                    {!isMe && (
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[11px] font-semibold text-slate-400">
                          {msg.userName}
                        </span>
                        {msg.teamId && (
                          <span className="bg-[#101A33] border border-white/10 px-1.5 py-0.5 rounded text-[9px] font-bold text-[#F5C451] uppercase">
                            {msg.teamId}
                          </span>
                        )}
                      </div>
                    )}

                    <div
                      className={`rounded-2xl text-xs leading-relaxed break-words overflow-hidden ${
                        isGif
                          ? 'border border-white/10 max-w-[200px]'
                          : isMe
                          ? 'px-3.5 py-2.5 bg-[#1D4ED8]/25 border border-[#3B82F6]/30 text-white rounded-tr-sm'
                          : 'px-3.5 py-2.5 bg-[#101A33] border border-white/[0.08] text-slate-200 rounded-tl-sm'
                      }`}
                    >
                      {isGif ? (
                        <img src={msg.text} alt="gif" className="w-full h-auto object-cover block" />
                      ) : (
                        msg.text
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {chatError && (
            <p role="alert" className="px-3 pt-2 text-xs font-medium text-red-400">
              {chatError}
            </p>
          )}

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-white/[0.07] flex gap-2 relative"
          >
            <button
              type="button"
              onClick={() => setShowGifPicker(!showGifPicker)}
              className={`w-10 h-10 border rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                showGifPicker
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#F5C451]'
                  : 'bg-[#101A33] border-white/10 text-slate-400 hover:text-white'
              }`}
              title="Send a GIF"
            >
              <ImageIcon size={15} />
            </button>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#060B19] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] transition-colors placeholder:text-slate-500"
              maxLength={150}
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="w-10 h-10 bg-[#D4AF37] disabled:opacity-40 hover:bg-[#F5C451] text-[#060B19] rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <Send size={14} />
            </button>
          </form>

          {showGifPicker && (
            <div className="absolute bottom-16 right-3 left-3 bg-[#0B1224] border border-white/10 rounded-2xl p-3.5 shadow-2xl z-[60] flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  GIF Search
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowGifPicker(false);
                    setGifSearchQuery('');
                  }}
                  className="text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSearchGifs} className="flex gap-2">
                <input
                  type="text"
                  value={gifSearchQuery}
                  onChange={(e) => setGifSearchQuery(e.target.value)}
                  placeholder="Search GIFs..."
                  className="flex-1 bg-[#060B19] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37] placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="px-3 bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs rounded-lg cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>

              <div className="grid grid-cols-4 gap-2 overflow-y-auto max-h-[160px] custom-scrollbar min-h-[80px]">
                {isSearchingGifs ? (
                  <div className="col-span-4 flex items-center justify-center py-8 text-xs text-slate-400">
                    Searching...
                  </div>
                ) : searchedGifs.length === 0 ? (
                  <div className="col-span-4 flex items-center justify-center py-8 text-xs text-slate-400">
                    {gifError || 'No GIFs found'}
                  </div>
                ) : (
                  searchedGifs.map((gif) => (
                    <button
                      key={gif.id}
                      type="button"
                      onClick={async () => {
                        try {
                          await sendMessage(roomId, gif.url, 'gif');
                          setChatError('');
                          stickToBottomRef.current = true;
                          setShowGifPicker(false);
                          setGifSearchQuery('');
                        } catch (err) {
                          console.error('[chat] Failed to send GIF', err);
                          setChatError('GIF could not be sent.');
                        }
                      }}
                      className="relative rounded-lg overflow-hidden border border-white/10 hover:border-[#D4AF37] aspect-video cursor-pointer bg-[#101A33]"
                    >
                      <img src={gif.url} alt={gif.name} className="w-full h-full object-cover" />
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TextChat;
