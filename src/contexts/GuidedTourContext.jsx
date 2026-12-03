import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useUserSettings } from './UserSettingsContext';
import { TOUR_MODES, getTourSteps } from '../lib/guidedTourSteps';

const GuidedTourContext = createContext({
  isOpen: false,
  showWelcome: false,
  mode: TOUR_MODES.FULL,
  steps: [],
  currentStepIndex: 0,
  currentStep: null,
  startTour: () => {},
  openWelcome: () => {},
  nextStep: () => {},
  prevStep: () => {},
  goToStep: () => {},
  skipTour: () => {},
  completeTour: () => {},
  resetTour: () => {},
});

export const useGuidedTour = () => useContext(GuidedTourContext);

const AUTO_PROMPT_PATHS = new Set(['/', '/rooms', '/create', '/join']);

export const GuidedTourProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { settings, updateSettings } = useUserSettings();

  const [isOpen, setIsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [mode, setMode] = useState(TOUR_MODES.FULL);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const autoPromptedSessionRef = useRef(false);

  const steps = useMemo(
    () => getTourSteps(mode, { isSignedIn: Boolean(user) }),
    [mode, user]
  );

  const isBlockedRoute =
    location.pathname.startsWith('/lobby/') ||
    location.pathname.startsWith('/auction/') ||
    location.pathname.startsWith('/summary/');
  const effectiveIsOpen = isOpen && !isBlockedRoute;
  const effectiveShowWelcome = effectiveIsOpen && showWelcome;

  const currentStep =
    effectiveIsOpen && !effectiveShowWelcome ? steps[currentStepIndex] || null : null;

  const ensureRouteForStep = useCallback(
    (step) => {
      if (!step?.route) return;
      const currentFull = `${location.pathname}${location.search}`;
      if (currentFull !== step.route) {
        navigate(step.route);
      }
    },
    [location.pathname, location.search, navigate]
  );

  const startTour = useCallback(
    (nextMode = TOUR_MODES.FULL, startIndex = 0) => {
      const nextSteps = getTourSteps(nextMode, { isSignedIn: Boolean(user) });
      if (!nextSteps.length) return;
      const boundedIndex = Math.max(0, Math.min(startIndex, nextSteps.length - 1));
      setMode(nextMode);
      setCurrentStepIndex(boundedIndex);
      setShowWelcome(false);
      setIsOpen(true);
      ensureRouteForStep(nextSteps[boundedIndex]);
    },
    [user, ensureRouteForStep]
  );

  const openWelcome = useCallback(() => {
    setShowWelcome(true);
    setIsOpen(true);
  }, []);

  const skipTour = useCallback(() => {
    setIsOpen(false);
    setShowWelcome(false);
    updateSettings({ tourCompleted: true });
  }, [updateSettings]);

  const completeTour = useCallback(() => {
    setIsOpen(false);
    setShowWelcome(false);
    updateSettings({ tourCompleted: true });
  }, [updateSettings]);

  const resetTour = useCallback(() => {
    autoPromptedSessionRef.current = false;
    updateSettings({ tourCompleted: false, autoStartTour: true });
  }, [updateSettings]);

  const nextStep = useCallback(() => {
    if (showWelcome) {
      startTour(mode, 0);
      return;
    }
    if (currentStepIndex + 1 >= steps.length) {
      completeTour();
      return;
    }
    const nextIdx = currentStepIndex + 1;
    setCurrentStepIndex(nextIdx);
    ensureRouteForStep(steps[nextIdx]);
  }, [showWelcome, mode, currentStepIndex, steps, startTour, completeTour, ensureRouteForStep]);

  const prevStep = useCallback(() => {
    if (showWelcome) return;
    if (currentStepIndex <= 0) return;
    const prevIdx = currentStepIndex - 1;
    setCurrentStepIndex(prevIdx);
    ensureRouteForStep(steps[prevIdx]);
  }, [showWelcome, currentStepIndex, steps, ensureRouteForStep]);

  const goToStep = useCallback(
    (index) => {
      if (index < 0 || index >= steps.length) return;
      setShowWelcome(false);
      setCurrentStepIndex(index);
      ensureRouteForStep(steps[index]);
    },
    [steps, ensureRouteForStep]
  );

  // Auto-prompt once on first visit to landing or room hub
  useEffect(() => {
    if (authLoading) return;
    if (autoPromptedSessionRef.current) return;
    if (!settings.autoStartTour || settings.tourCompleted) return;
    if (!AUTO_PROMPT_PATHS.has(location.pathname)) return;

    autoPromptedSessionRef.current = true;
    const timer = setTimeout(() => {
      setShowWelcome(true);
      setIsOpen(true);
    }, 900);
    return () => clearTimeout(timer);
  }, [authLoading, settings.autoStartTour, settings.tourCompleted, location.pathname]);

  return (
    <GuidedTourContext.Provider
      value={{
        isOpen: effectiveIsOpen,
        showWelcome: effectiveShowWelcome,
        mode,
        steps,
        currentStepIndex,
        currentStep,
        startTour,
        openWelcome,
        nextStep,
        prevStep,
        goToStep,
        skipTour,
        completeTour,
        resetTour,
      }}
    >
      {children}
    </GuidedTourContext.Provider>
  );
};
