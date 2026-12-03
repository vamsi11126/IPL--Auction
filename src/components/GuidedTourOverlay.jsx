import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  PlusCircle,
  Hash,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useGuidedTour } from '../contexts/GuidedTourContext';
import { TOUR_MODES } from '../lib/guidedTourSteps';

const SPOTLIGHT_PADDING = 10;
const CARD_GAP = 14;
const MotionDiv = motion.div;

export default function GuidedTourOverlay() {
  const {
    isOpen,
    showWelcome,
    steps,
    currentStepIndex,
    currentStep,
    startTour,
    nextStep,
    prevStep,
    skipTour,
    completeTour,
  } = useGuidedTour();

  const [trackedTarget, setTrackedTarget] = useState(null);
  const [cardSize, setCardSize] = useState({ width: 370, height: 240 });
  const cardRef = useRef(null);
  const scrolledStepIdRef = useRef(null);

  const targetRect =
    isOpen && !showWelcome && currentStep?.id && trackedTarget?.stepId === currentStep.id
      ? trackedTarget.rect
      : null;

  // Measure tooltip card dimensions for viewport-safe positioning
  useLayoutEffect(() => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setCardSize({ width: rect.width, height: rect.height });
    }
  }, [isOpen, showWelcome, currentStepIndex, targetRect]);

  // Locate and track the highlighted DOM element across route & tab transitions
  useEffect(() => {
    if (!isOpen || showWelcome || !currentStep?.target) {
      return;
    }

    let cancelled = false;
    let resizeObserver = null;
    let retryTimer = null;
    let attempts = 0;

    const updateRect = (el) => {
      if (cancelled || !el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      setTrackedTarget({
        stepId: currentStep.id,
        rect: {
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
          right: r.right,
          bottom: r.bottom,
        },
      });
    };

    const findAndAttach = () => {
      if (cancelled) return;
      const el = document.querySelector(currentStep.target);
      if (!el) {
        attempts += 1;
        if (attempts < 45) {
          retryTimer = setTimeout(findAndAttach, 60);
        } else {
          setTrackedTarget(null);
        }
        return;
      }

      if (scrolledStepIdRef.current !== currentStep.id) {
        scrolledStepIdRef.current = currentStep.id;
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }

      updateRect(el);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => updateRect(el));
        resizeObserver.observe(el);
      }

      // Smoothly re-measure during smooth scroll animation
      const settleTimers = [120, 280, 480].map((delay) =>
        setTimeout(() => updateRect(el), delay)
      );
      retryTimer = settleTimers[settleTimers.length - 1];
    };

    const handleViewportChange = () => {
      const el = document.querySelector(currentStep.target);
      if (el) updateRect(el);
    };

    findAndAttach();
    window.addEventListener('scroll', handleViewportChange, true);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('scroll', handleViewportChange, true);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [isOpen, showWelcome, currentStep]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        skipTour();
      } else if (!showWelcome && e.key === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (!showWelcome && e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showWelcome, nextStep, prevStep, skipTour]);

  if (!isOpen) return null;

  const isLastStep = currentStepIndex >= steps.length - 1;
  const progressPercent =
    steps.length > 0 ? Math.round(((currentStepIndex + 1) / steps.length) * 100) : 0;

  // Compute responsive tooltip position
  const getCardPosition = () => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const width = Math.min(380, vw - 24);
    const height = cardSize.height || 240;

    if (!targetRect) {
      return {
        top: Math.max(16, (vh - height) / 2),
        left: Math.max(12, (vw - width) / 2),
        width,
      };
    }

    const paddedTop = targetRect.top - SPOTLIGHT_PADDING;
    const paddedBottom = targetRect.bottom + SPOTLIGHT_PADDING;
    const paddedLeft = targetRect.left - SPOTLIGHT_PADDING;
    const paddedRight = targetRect.right + SPOTLIGHT_PADDING;

    const spaceBelow = vh - paddedBottom;
    const spaceAbove = paddedTop;
    const spaceRight = vw - paddedRight;
    const spaceLeft = paddedLeft;

    const preferred = currentStep?.placement || 'bottom';
    let top = paddedBottom + CARD_GAP;
    let left = paddedLeft + targetRect.width / 2 - width / 2;

    if (preferred === 'bottom' && spaceBelow >= height + CARD_GAP) {
      top = paddedBottom + CARD_GAP;
    } else if (preferred === 'top' && spaceAbove >= height + CARD_GAP) {
      top = paddedTop - height - CARD_GAP;
    } else if (preferred === 'right' && spaceRight >= width + CARD_GAP && vw >= 768) {
      top = paddedTop + targetRect.height / 2 - height / 2;
      left = paddedRight + CARD_GAP;
    } else if (preferred === 'left' && spaceLeft >= width + CARD_GAP && vw >= 768) {
      top = paddedTop + targetRect.height / 2 - height / 2;
      left = paddedLeft - width - CARD_GAP;
    } else if (spaceBelow >= spaceAbove) {
      top = Math.min(vh - height - 12, paddedBottom + CARD_GAP);
    } else {
      top = Math.max(12, paddedTop - height - CARD_GAP);
    }

    left = Math.max(12, Math.min(vw - width - 12, left));
    top = Math.max(12, Math.min(vh - height - 12, top));

    return { top, left, width };
  };

  const cardPos = !showWelcome ? getCardPosition() : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[990] pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label="CrickAuction Guided Tour"
        >
          {/* Dimmed backdrop when showing Welcome modal or when element is off-screen/loading */}
          {(showWelcome || !targetRect) && (
            <MotionDiv
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={skipTour}
              className="fixed inset-0 bg-[#060B19]/80 backdrop-blur-sm"
            />
          )}

          {/* Click blocker outside spotlight while allowing backdrop click to skip */}
          {!showWelcome && targetRect && (
            <>
              <div
                onClick={skipTour}
                className="fixed inset-0 bg-transparent"
                aria-hidden="true"
              />
              <MotionDiv
                initial={false}
                animate={{
                  top: Math.max(4, targetRect.top - SPOTLIGHT_PADDING),
                  left: Math.max(4, targetRect.left - SPOTLIGHT_PADDING),
                  width: targetRect.width + SPOTLIGHT_PADDING * 2,
                  height: targetRect.height + SPOTLIGHT_PADDING * 2,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="fixed rounded-2xl border-2 border-[#D4AF37] pointer-events-none z-[991]"
                style={{
                  boxShadow:
                    '0 0 0 9999px rgba(6, 11, 25, 0.78), 0 0 28px rgba(212, 175, 55, 0.35)',
                }}
              />
            </>
          )}

          {/* Welcome / Tour Selector Modal */}
          {showWelcome ? (
            <div className="fixed inset-0 z-[992] flex items-center justify-center p-4 pointer-events-none">
              <MotionDiv
                ref={cardRef}
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                className="pointer-events-auto relative w-full max-w-md ipl-glass-gold rounded-2xl p-6 shadow-2xl text-white"
              >
                <button
                  type="button"
                  onClick={skipTour}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close guided tour"
                >
                  <X size={15} />
                </button>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5C451] mb-3">
                  <Compass size={12} />
                  <span>Interactive Walkthrough</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
                  Welcome to CrickAuction
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Take a quick guided tour to see how to create an auction room, configure formats &amp; hotspot mode, or join a live lobby.
                </p>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => startTour(TOUR_MODES.FULL)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles size={15} />
                      <span>Start Full Tour (Create &amp; Join)</span>
                    </span>
                    <ArrowRight size={15} />
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => startTour(TOUR_MODES.CREATE)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0B1224] hover:bg-[#101A33] border border-white/10 hover:border-[#D4AF37]/40 text-xs font-semibold text-slate-200 transition-all cursor-pointer"
                    >
                      <PlusCircle size={14} className="text-[#D4AF37]" />
                      <span>Create Room Tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startTour(TOUR_MODES.JOIN)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0B1224] hover:bg-[#101A33] border border-white/10 hover:border-[#D4AF37]/40 text-xs font-semibold text-slate-200 transition-all cursor-pointer"
                    >
                      <Hash size={14} className="text-[#D4AF37]" />
                      <span>Join Room Tour</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
                  <span>Replay anytime from the Hub or Settings</span>
                  <button
                    type="button"
                    onClick={skipTour}
                    className="text-slate-300 hover:text-white font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Skip for now
                  </button>
                </div>
              </MotionDiv>
            </div>
          ) : (
            /* Step Spotlight Popover Card */
            <MotionDiv
              ref={cardRef}
              key={currentStep?.id || 'tour-card'}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                top: cardPos.top,
                left: cardPos.left,
                width: cardPos.width,
              }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              style={{ position: 'fixed' }}
              className="z-[992] ipl-glass-gold rounded-2xl p-5 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5C451]">
                  <Compass size={11} />
                  <span>{currentStep?.badge || 'Guided Tour'}</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold text-slate-400">
                    {currentStepIndex + 1}/{steps.length}
                  </span>
                  <button
                    type="button"
                    onClick={skipTour}
                    className="p-1 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Skip guided tour"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mb-3.5">
                <div
                  className="h-full bg-[#D4AF37] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
                {currentStep?.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                {currentStep?.description}
              </p>

              <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={skipTour}
                  className="text-[11px] font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Skip
                </button>

                <div className="flex items-center gap-2">
                  {currentStepIndex > 0 && (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0B1224] hover:bg-[#101A33] border border-white/10 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={13} />
                      <span>Back</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={isLastStep ? completeTour : nextStep}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#F5C451] text-[#060B19] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    {isLastStep ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>Finish</span>
                      </>
                    ) : (
                      <>
                        <span>Next</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </MotionDiv>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
