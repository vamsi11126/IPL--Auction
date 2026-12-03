import React, { useState } from 'react';
import { Send, Star, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const CATEGORIES = [
  { id: 'general', label: 'General', desc: 'Overall experience' },
  { id: 'bug', label: 'Bug Report', desc: 'Something broken' },
  { id: 'feature', label: 'Feature Request', desc: 'New idea or rule' },
  { id: 'ui', label: 'UI / UX', desc: 'Design & layout' },
];

export default function FeedbackForm() {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState('general');
  const [email, setEmail] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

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

  const handleReset = () => {
    setSubmitted(false);
    setError(null);
    setEmail('');
    setFeedbackText('');
    setRating(5);
    setCategory('general');
  };

  if (submitted) {
    return (
      <div className="py-10 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Feedback Submitted</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Thank you for helping us refine CrickAuction. Every submission is reviewed directly by our team.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Send Another Response</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Experience Rating
        </label>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`Rate ${star} out of 5 stars`}
              className="focus:outline-none transition-transform hover:scale-110 cursor-pointer p-0.5"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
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

      <div className="space-y-2">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Category
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                category === cat.id
                  ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#F5C451]'
                  : 'border-white/[0.07] hover:border-white/20 bg-[#060B19]/60 text-slate-300'
              }`}
            >
              <div className="text-xs font-bold">{cat.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{cat.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {user?.email ? (
        <div className="rounded-xl border border-white/[0.07] bg-[#060B19]/50 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">Submitting as</span>
          <span className="font-semibold text-slate-200 truncate ml-3">
            {user.displayName || 'Manager'} ({user.email})
          </span>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Email <span className="text-slate-500 normal-case font-normal">(optional, for follow-up)</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full bg-[#060B19] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Message <span className="text-[#D4AF37]">*</span>
        </label>
        <textarea
          required
          rows={4}
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          placeholder="Share ideas, auction balance suggestions, UI feedback, or bug reports..."
          className="w-full bg-[#060B19] border border-white/10 rounded-xl px-3.5 py-3 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37] resize-none"
        />
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 p-3 rounded-xl">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !feedbackText.trim()}
          className="w-full sm:w-auto px-6 h-11 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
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
      </div>
    </form>
  );
}
