import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquarePlus, X, Send, Star, CheckCircle2, Loader2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const CATEGORIES = [
  { id: 'general', label: 'General' },
  { id: 'bug', label: 'Bug Report' },
  { id: 'feature', label: 'Feature' },
  { id: 'ui', label: 'UI / UX' },
];

const FeedbackModal = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState('general');
  const [email, setEmail] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  if (location.pathname !== '/') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const isGuest = user?.isAnonymous || user?.providerData?.length === 0;
      const authType = user ? (isGuest ? 'guest' : 'google') : 'anonymous';
      const userEmail = user?.email || email.trim() || 'Not provided';
      const userName = user?.displayName || (isGuest ? 'Guest Manager' : 'Anonymous');
      const finalRating = Math.max(1, Math.min(5, Number(rating) || 1));

      await addDoc(collection(db, 'feedbacks'), {
        email: userEmail,
        userName,
        authType,
        userId: user?.uid || null,
        userPhoto: user?.photoURL || null,
        category,
        rating: finalRating,
        feedback: feedbackText.trim(),
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch {
      setError('Unable to send right now. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setSubmitted(false);
      setError(null);
      setEmail('');
      setFeedbackText('');
      setRating(5);
      setCategory('general');
    }, 300);
  };

  return (
    <>
      <motion.button
        id="feedback-fab-button"
        onClick={() => setIsOpen(true)}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="fixed bottom-5 right-5 z-[90] flex items-center gap-2 bg-[#0B1224]/90 hover:bg-[#101A33] text-slate-200 px-3.5 py-2 rounded-full border border-white/10 hover:border-[#D4AF37]/40 backdrop-blur-xl shadow-xl transition-all cursor-pointer"
      >
        <MessageSquarePlus className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span className="text-[11px] font-semibold tracking-wide">Feedback</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="absolute inset-0 bg-[#060B19]/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-[390px] bg-[#0B1224] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center text-center px-6 pt-6 pb-4 border-b border-white/[0.07]">
                <h3 className="text-sm font-bold text-white">Share Feedback</h3>
                <p className="text-xs text-slate-400 mt-0.5">Help improve CrickAuction</p>
              </div>

              <div className="p-6">
                {submitted ? (
                  <div className="py-6 text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-white">Feedback Submitted</p>
                    <p className="text-xs text-slate-400">
                      Thank you for helping us refine the auction experience.
                    </p>
                    <button
                      onClick={handleClose}
                      className="mt-2 w-full h-10 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Rating
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 transition-colors ${
                                star <= (hoverRating || rating)
                                  ? 'text-[#F5C451] fill-[#F5C451]'
                                  : 'text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs font-mono font-semibold text-[#F5C451]">
                          {hoverRating || rating}/5
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Category
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCategory(cat.id)}
                            className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer text-xs font-semibold ${
                              category === cat.id
                                ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F5C451]'
                                : 'border-white/[0.07] hover:border-white/20 bg-[#060B19]/60 text-slate-400'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(!user || !user.email) && (
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Email <span className="text-slate-500 normal-case">(optional)</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="w-full bg-[#060B19] border border-white/10 rounded-xl px-3 py-2.5 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Message <span className="text-[#D4AF37]">*</span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Share ideas, UI feedback, or bug reports..."
                        className="w-full bg-[#060B19] border border-white/10 rounded-xl px-3 py-2.5 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37] resize-none"
                      />
                    </div>

                    {error && (
                      <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 p-2.5 rounded-xl">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting || !feedbackText.trim()}
                      className="w-full h-11 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Feedback</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FeedbackModal;
