import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, AlertCircle, X, Gavel } from 'lucide-react';

import { useAuction } from '../contexts/AuctionContext';
import { useAuth } from '../contexts/AuthContext';
import { useUserSettings } from '../contexts/UserSettingsContext';
import { IPL_PLAYERS } from '../data/players';
import { TEAMS } from '../data/teams';
import PageLoader from '../components/PageLoader';
import ConfirmDialog from '../components/ConfirmDialog';
import useRoomServer from '../hooks/useRoomServer';
import { withServerParam } from '../lib/auctionServers';
import { isHotspotRoomCode } from '../lib/roomCodes';
import useDocumentTitle from '../hooks/useDocumentTitle';
import {
  clampTimer,
  countOverseas,
  isOverseasPlayer,
  timerProgress,
  toFiniteNumber,
} from '../lib/auctionDisplay';
import { getLiveRemainingMs, isInLastCall } from '../lib/localAuctionEngine';
import { evaluateSquadStrength } from '../lib/squadRatingEngine';

import AuctionNavbar from '../components/auction/AuctionNavbar';
import ArenaView from '../components/auction/ArenaView';
import SquadsView from '../components/auction/SquadsView';
import CatalogView from '../components/auction/CatalogView';
import WarRoomView from '../components/auction/WarRoomView';
import HostDeskDrawer from '../components/auction/HostDeskDrawer';

const AuctionRoom = () => {
  const { id } = useParams();
  useDocumentTitle(
    `Auction Room #${id || ''} | CrickAuction`,
    'Live multiplayer IPL Auction bidding arena.',
    true
  );
  const navigate = useNavigate();
  const { server, ready: serverReady } = useRoomServer(id);
  const {
    currentAuction,
    team,
    roomTeams,
    loading,
    placeBid,
    joinAuction,
    joinRoomDb,
    endPlayerAuction,
    pauseAuction,
    resumeAuction,
    endAuction,
    messages,
    updateRoomSettings,
    kickPlayer,
    getSyncedTime,
  } = useAuction();
  const { user } = useAuth();
  const { settings, updateSettings } = useUserSettings();

  const [activeScreen, setActiveScreen] = useState('arena');
  const [selectedTeamId, setSelectedTeamId] = useState('CSK');
  const [activeOverlayTab, setActiveOverlayTab] = useState('upcoming');

  const [, setTimerTick] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHostDesk, setShowHostDesk] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [optimisticState, setOptimisticState] = useState(null);
  const [joiningTeam, setJoiningTeam] = useState(null);
  const [banError, setBanError] = useState(null);
  const [isBiddingInFlight, setIsBiddingInFlight] = useState(false);
  const [spectateMode, setSpectateMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('spectate') === 'true';
  });

  const celebrationAudioRef = useRef(null);
  const redirectedToLobbyRef = useRef(false);

  useEffect(() => {
    if (optimisticState && currentAuction?.currentAuction?.currentBid >= optimisticState.currentBid) {
      setOptimisticState(null);
    }
  }, [currentAuction?.currentAuction?.currentBid, optimisticState]);

  const displayAuctionState = optimisticState || currentAuction?.currentAuction;

  const configuredBidTimer = toFiniteNumber(currentAuction?.settings?.bidTimer, 10);
  const timerTotal = configuredBidTimer > 0 ? configuredBidTimer : 10;
  const isTimerBidding = displayAuctionState?.status === 'bidding';
  const isTimerPaused = displayAuctionState?.status === 'paused';
  const isHotspotRoom = isHotspotRoomCode(id) || currentAuction?.server === 'local';
  const inLastCall = isHotspotRoom && isInLastCall(displayAuctionState);
  const rawMsRemaining = isHotspotRoom
    ? getLiveRemainingMs(displayAuctionState)
    : isTimerPaused
    ? Math.max(0, displayAuctionState?.remainingMs || 0)
    : isTimerBidding && displayAuctionState?.timerEndsAt
    ? Math.max(0, displayAuctionState.timerEndsAt - getSyncedTime())
    : 0;
  const rawSecondsRemaining =
    isTimerBidding || isTimerPaused ? Math.ceil(rawMsRemaining / 1000) : 0;
  const secondsRemaining =
    isTimerBidding || isTimerPaused ? clampTimer(rawSecondsRemaining, timerTotal) : 0;
  const timerPercent =
    isTimerBidding || isTimerPaused ? timerProgress(rawSecondsRemaining, timerTotal) : 0;

  const liveTeamRatings = useMemo(() => {
    const minPlayers =
      currentAuction?.auctionType === 'sprint5'
        ? 5
        : currentAuction?.auctionType === 'sprint11'
        ? 11
        : 18;
    const ratingMap = {};

    TEAMS.forEach((teamItem) => {
      const teamDoc = roomTeams.find((doc) => doc.teamId === teamItem.id);
      const squad = teamDoc?.squad || [];
      const evaluation = evaluateSquadStrength(squad, minPlayers);
      const avgRating = squad.length > 0 ? evaluation.overallScore.toFixed(1) : null;

      ratingMap[teamItem.id] = {
        totalRating: evaluation.overallScore,
        avgRating,
        playerCount: squad.length,
        playingXIRating: evaluation.playingXIRating,
        balanceScore: evaluation.balanceScore,
        benchScore: evaluation.benchScore,
        balanceTags: evaluation.balanceTags,
      };
    });

    const rankedTeams = [...TEAMS].sort((a, b) => {
      const rA = ratingMap[a.id]?.avgRating ? parseFloat(ratingMap[a.id].avgRating) : 0;
      const rB = ratingMap[b.id]?.avgRating ? parseFloat(ratingMap[b.id].avgRating) : 0;
      if (rB !== rA) return rB - rA;
      return a.name.localeCompare(b.name);
    });

    return { ratingMap, rankedTeams };
  }, [roomTeams, currentAuction]);

  useEffect(() => {
    if (!celebrationAudioRef.current) {
      celebrationAudioRef.current = new Audio();
    }
    const unlockAudio = () => {
      if (celebrationAudioRef.current) {
        celebrationAudioRef.current.src =
          'data:audio/mp3;base64,//NExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
        celebrationAudioRef.current
          .play()
          .then(() => {
            celebrationAudioRef.current.pause();
            celebrationAudioRef.current.currentTime = 0;
          })
          .catch(() => {});
      }
    };

    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('touchstart', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  useEffect(() => {
    if (!serverReady) return;
    if (currentAuction?.status === 'completed') {
      navigate(withServerParam(`/summary/${id}`, server), { replace: true });
    }
  }, [currentAuction?.status, id, navigate, server, serverReady]);

  useEffect(() => {
    if (!serverReady) return;
    if (!user && !loading && !redirectedToLobbyRef.current) {
      redirectedToLobbyRef.current = true;
      navigate(withServerParam(`/lobby/${id}`, server), { replace: true });
    }
  }, [user, loading, id, navigate, server, serverReady]);

  const TEAM_SONGS = {
    csk: '/CSK.mp3',
    mi: '/MI.mp3',
    rcb: '/RCB.mp3',
    kkr: '/KKR.mp3',
    dc: '/DC.mp3',
    pbks: '/PBKS.mp3',
    rr: '/RR.mp3',
    srh: '/SRH.mp3',
    lsg: '/LSG.mp3',
    gt: '/GT.mp3',
  };

  useEffect(() => {
    if (team?.teamId) setSelectedTeamId(team.teamId);
  }, [team?.teamId]);

  const currentPlayer = useMemo(() => {
    return IPL_PLAYERS.find((p) => p.id === displayAuctionState?.playerId) || IPL_PLAYERS[0];
  }, [displayAuctionState?.playerId]);

  const isTtsEnabled = settings.ttsEnabled;
  const setIsTtsEnabled = (val) => updateSettings({ ttsEnabled: Boolean(val) });
  const ttsSpeed = settings.ttsSpeed;
  const setTtsSpeed = (val) => updateSettings({ ttsSpeed: val });
  const [ttsPitch] = useState(1.05);
  const [availableVoices, setAvailableVoices] = useState([]);
  const selectedVoiceName = settings.ttsVoiceName;
  const setSelectedVoiceName = (val) => updateSettings({ ttsVoiceName: val });

  const lastSpokenPlayerIdRef = useRef(null);
  const lastSpokenBidRef = useRef(0);
  const lastSpokenStatusRef = useRef(null);

  const formatPriceForSpeech = (amount) => {
    if (amount === 0) return 'zero crores';
    if (amount < 1) {
      const lakhs = Math.round(amount * 100);
      return `${lakhs} lakh${lakhs !== 1 ? 's' : ''}`;
    }
    const crores = Math.floor(amount);
    const lakhs = Math.round((amount - crores) * 100);
    if (lakhs === 0) return `${crores} crore${crores !== 1 ? 's' : ''}`;
    return `${crores} crore${crores !== 1 ? 's' : ''} ${lakhs} lakh${lakhs !== 1 ? 's' : ''}`;
  };

  const FEMALE_VOICE_PATTERNS = [
    'neerja',
    'heera',
    'veena',
    'google uk english female',
    'google us english',
    'aria',
    'jenny',
    'sonia',
    'libby',
    'zira',
    'hazel',
    'susan',
    'samantha',
    'karen',
    'moira',
    'tessa',
    'victoria',
    'serena',
    'kate',
    'natasha',
    'clara',
    'female',
  ];

  const MALE_VOICE_EXCLUSIONS = [
    'male',
    'david',
    'mark',
    'daniel',
    'rishi',
    'prabhat',
    'george',
    'james',
    'ryan',
    'guy',
    'richard',
    'sean',
    'alex',
    'fred',
    'aaron',
    'arthur',
    'oliver',
    'william',
    'christopher',
    'eric',
    'roger',
    'steffan',
    'thomas',
  ];

  const pickFemaleVoices = (voices) => {
    const english = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    const nonMale = english.filter((v) => {
      const lower = v.name.toLowerCase();
      return !MALE_VOICE_EXCLUSIONS.some((m) => lower.includes(m));
    });

    const preferred = nonMale.filter((v) => {
      const lower = v.name.toLowerCase();
      return FEMALE_VOICE_PATTERNS.some((p) => lower.includes(p));
    });

    preferred.sort((a, b) => {
      const aLower = a.name.toLowerCase();
      const bLower = b.name.toLowerCase();
      const aIdx = FEMALE_VOICE_PATTERNS.findIndex((p) => aLower.includes(p));
      const bIdx = FEMALE_VOICE_PATTERNS.findIndex((p) => bLower.includes(p));
      return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
    });

    if (preferred.length > 0) return preferred;
    if (nonMale.length > 0) return nonMale.slice(0, 5);
    return [];
  };

  const getVoiceLabel = (name) => {
    const cleanName = name.toLowerCase();
    if (cleanName.includes('neerja')) return 'Neerja (Indian Female)';
    if (cleanName.includes('heera')) return 'Heera (Indian Female)';
    if (cleanName.includes('veena')) return 'Veena (Indian Female)';
    if (cleanName.includes('zira')) return 'Zira (US Female)';
    if (cleanName.includes('aria')) return 'Aria (US Female)';
    if (cleanName.includes('jenny')) return 'Jenny (US Female)';
    if (cleanName.includes('sonia')) return 'Sonia (UK Female)';
    if (cleanName.includes('libby')) return 'Libby (UK Female)';
    if (cleanName.includes('hazel')) return 'Hazel (UK Female)';
    if (cleanName.includes('samantha')) return 'Samantha (US Female)';
    if (cleanName.includes('google uk english female')) return 'UK English Female';
    if (cleanName.includes('google us english')) return 'US English Female';
    return name.replace('Microsoft', '').replace('Google', '').replace('Desktop', '').trim();
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        const femaleVoices = pickFemaleVoices(voices);
        setAvailableVoices(femaleVoices);

        if (femaleVoices.length > 0) {
          const currentStillValid = femaleVoices.some((v) => v.name === selectedVoiceName);
          if (!selectedVoiceName || !currentStillValid) {
            setSelectedVoiceName(femaleVoices[0].name);
          }
        }
      };

      updateVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
      };
    }
  }, [selectedVoiceName]);

  const speak = (text) => {
    if (!isTtsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const femaleVoices = pickFemaleVoices(voices);
    const chosen =
      femaleVoices.find((v) => v.name === selectedVoiceName) ||
      femaleVoices[0] ||
      null;
    if (chosen) utterance.voice = chosen;
    utterance.rate = ttsSpeed;
    utterance.pitch = ttsPitch;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (currentAuction?.status !== 'active' || !displayAuctionState) return;

    const playerId = displayAuctionState.playerId;
    const currentBidVal = displayAuctionState.currentBid || 0;
    const status = displayAuctionState.status;
    const highBidderTeamId = displayAuctionState.highBidderTeamId;

    if (status === 'paused') {
      if (lastSpokenStatusRef.current !== 'paused') {
        lastSpokenStatusRef.current = 'paused';
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        speak('Auction paused by Admin.');
      }
      return;
    }

    if (status === 'bidding') {
      if (lastSpokenStatusRef.current === 'paused') {
        lastSpokenStatusRef.current = 'bidding';
        speak('Auction resumed. Bidding is open.');
        return;
      }
      if (lastSpokenPlayerIdRef.current !== playerId) {
        lastSpokenPlayerIdRef.current = playerId;
        lastSpokenBidRef.current = 0;
        lastSpokenStatusRef.current = 'bidding';
        const pName = currentPlayer?.name || 'Player';
        const pRole = currentPlayer?.role || '';
        const baseValStr = formatPriceForSpeech(currentPlayer?.basePrice || 0);
        speak(`Now up for auction: ${pName}, a ${pRole}. Base price: ${baseValStr}.`);
      } else if (currentBidVal > lastSpokenBidRef.current) {
        lastSpokenBidRef.current = currentBidVal;
        const teamName =
          TEAMS.find((t) => t.id === highBidderTeamId)?.name || highBidderTeamId || 'a manager';
        speak(`Bid is ${formatPriceForSpeech(currentBidVal)} with ${teamName}!`);
      }
    } else if (status === 'sold' && lastSpokenStatusRef.current !== 'sold') {
      lastSpokenStatusRef.current = 'sold';
      const teamName =
        TEAMS.find((t) => t.id === highBidderTeamId)?.name || highBidderTeamId || 'a franchise';
      speak(
        `Sold! ${currentPlayer?.name || 'Player'} goes to ${teamName} for ${formatPriceForSpeech(currentBidVal)}!`
      );
    } else if (status === 'unsold' && lastSpokenStatusRef.current !== 'unsold') {
      lastSpokenStatusRef.current = 'unsold';
      speak(`${currentPlayer?.name || 'Player'} is unsold.`);
    }
  }, [
    displayAuctionState?.playerId,
    displayAuctionState?.currentBid,
    displayAuctionState?.status,
    currentAuction?.status,
    isTtsEnabled,
    currentPlayer,
  ]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const isAdmin = currentAuction?.hostId === user?.uid;
  const currentBid = displayAuctionState?.currentBid || 0;
  const increment = currentBid < 5 ? 0.2 : 0.25;
  const nextBidAmount = currentBid === 0 ? currentPlayer?.basePrice || 0 : currentBid + increment;

  const playerCategories = useMemo(() => {
    const soldIds = new Set();
    const soldWithBids = {};
    roomTeams.forEach((t) => {
      (t.squad || []).forEach((p) => {
        soldIds.add(p.id);
        soldWithBids[p.id] = { bid: p.bid, teamId: t.teamId };
      });
    });

    const playerOrder =
      currentAuction?.playerOrder || Array.from({ length: IPL_PLAYERS.length }, (_, i) => i);
    const currentPlayerId = displayAuctionState?.playerId;
    const currentPlayerIndexInOrder = playerOrder.indexOf(
      IPL_PLAYERS.findIndex((p) => p.id === currentPlayerId)
    );

    const upcoming = [];
    const sold = [];
    const unsold = [];

    playerOrder.forEach((idx, i) => {
      const p = IPL_PLAYERS[idx];
      if (!p) return;
      if (soldIds.has(p.id)) {
        sold.push({ ...p, ...soldWithBids[p.id] });
      } else if (i < currentPlayerIndexInOrder) {
        unsold.push(p);
      } else {
        upcoming.push(p);
      }
    });

    return { upcoming, sold, unsold };
  }, [currentAuction?.playerOrder, displayAuctionState?.playerId, roomTeams]);

  useEffect(() => {
    if (!serverReady || !id || !user?.uid) return;
    const unsub = joinAuction(id, user.uid, server);
    const autoJoin = async () => {
      try {
        await joinRoomDb(id, user.uid, { name: user.displayName || 'Manager' }, server);
      } catch (e) {
        if (e?.message?.includes('kicked')) setBanError(e.message);
      }
    };
    autoJoin();
    return () => unsub();
  }, [id, user?.uid, user?.displayName, joinAuction, joinRoomDb, server, serverReady]);

  useEffect(() => {
    if (currentAuction && user && currentAuction.bannedPlayers?.includes(user.uid)) {
      setBanError('You have been kicked from this room.');
    }
  }, [currentAuction, user]);

  const audioCtxRef = useRef(null);
  const playBeep = (freq = 440, duration = 0.1) => {
    if (!settings.soundEffectsEnabled || displayAuctionState?.status === 'paused') return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore audio context failures
    }
  };

  const lastHandledSoundStatusRef = useRef(null);
  useEffect(() => {
    const status = displayAuctionState?.status;
    let rafId;

    if (status === 'sold') {
      const key = `sold_${displayAuctionState?.highBidderTeamId}_${displayAuctionState?.currentBid}`;
      if (lastHandledSoundStatusRef.current !== key) {
        lastHandledSoundStatusRef.current = key;
        const teamId = displayAuctionState?.highBidderTeamId;
        if (settings.confettiEnabled) {
          const end = Date.now() + 2500;
          const frame = () => {
            confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } });
            confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } });
            if (Date.now() < end) rafId = requestAnimationFrame(frame);
          };
          frame();
        }

        if (settings.soundEffectsEnabled && teamId && TEAM_SONGS[teamId.toLowerCase()]) {
          if (!celebrationAudioRef.current) celebrationAudioRef.current = new Audio();
          const audio = celebrationAudioRef.current;
          try {
            audio.pause();
            audio.src = TEAM_SONGS[teamId.toLowerCase()];
            audio.volume = 0.5;
            audio.play().catch(() => {});
          } catch {
            // ignore
          }
        }
      }
    } else if (status === 'unsold') {
      const key = `unsold_${displayAuctionState?.playerId}`;
      if (lastHandledSoundStatusRef.current !== key) {
        lastHandledSoundStatusRef.current = key;
        if (settings.soundEffectsEnabled) {
          if (!celebrationAudioRef.current) celebrationAudioRef.current = new Audio();
          const audio = celebrationAudioRef.current;
          try {
            audio.pause();
            audio.src = '/unsold1.mpeg';
            audio.volume = 0.6;
            audio.play().catch(() => {});
          } catch {
            // ignore
          }
        }
      }
    } else {
      lastHandledSoundStatusRef.current = null;
      if (celebrationAudioRef.current) {
        celebrationAudioRef.current.pause();
        celebrationAudioRef.current.currentTime = 0;
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    displayAuctionState?.status,
    displayAuctionState?.highBidderTeamId,
    displayAuctionState?.playerId,
    displayAuctionState?.currentBid,
  ]);

  const lastBeepedSecRef = useRef(-1);
  const endTriggeredRef = useRef(false);

  useEffect(() => {
    endTriggeredRef.current = false;
  }, [displayAuctionState?.playerId]);

  useEffect(() => {
    if (
      currentAuction?.status !== 'active' ||
      !displayAuctionState ||
      (displayAuctionState?.status !== 'bidding' && displayAuctionState?.status !== 'paused')
    ) {
      return;
    }
    if (displayAuctionState?.status === 'paused') {
      setTimerTick((t) => t + 1);
      return;
    }

    lastBeepedSecRef.current = -1;
    const isHotspot = isHotspotRoomCode(id) || currentAuction?.server === 'local';
    const interval = setInterval(() => {
      const rawMs = isHotspot
        ? getLiveRemainingMs(displayAuctionState)
        : displayAuctionState.timerEndsAt - getSyncedTime();
      const diff = Math.max(0, Math.ceil(rawMs / 1000));

      if (diff <= 5 && diff > 0 && diff !== lastBeepedSecRef.current) {
        lastBeepedSecRef.current = diff;
        playBeep(diff === 1 ? 880 : 440, 0.1);
      }

      setTimerTick((t) => t + 1);
      if (diff === 0 && !isHotspot) {
        const shouldTrigger =
          (isAdmin || rawMs < -1500) &&
          displayAuctionState.status === 'bidding' &&
          !endTriggeredRef.current;
        if (shouldTrigger) {
          endTriggeredRef.current = true;
          clearInterval(interval);
          setTimeout(() => {
            endPlayerAuction(id);
          }, 300);
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [
    displayAuctionState?.timerEndsAt,
    displayAuctionState?.status,
    currentAuction?.status,
    isAdmin,
    id,
    endPlayerAuction,
    getSyncedTime,
  ]);

  const handleBid = async () => {
    if (isBiddingInFlight || displayAuctionState?.highBidderId === user?.uid) return;

    if ((team?.budgetRemaining || 0) < nextBidAmount) {
      setError('Insufficient Purse Remaining');
      playBeep(220, 0.3);
      setTimeout(() => setError(''), 3000);
      return;
    }

    const squadLimit = toFiniteNumber(currentAuction?.squadLimit, 25);
    if ((team?.squad?.length || 0) >= squadLimit) {
      setError(`Squad Full (Max ${squadLimit} Players)`);
      playBeep(220, 0.3);
      setTimeout(() => setError(''), 3000);
      return;
    }

    const isOverseas = isOverseasPlayer(currentPlayer);
    const overseasLimit = toFiniteNumber(currentAuction?.overseasLimit, 8);
    if (isOverseas && countOverseas(team?.squad, IPL_PLAYERS) >= overseasLimit) {
      setError(`Overseas Limit Reached (Max ${overseasLimit})`);
      playBeep(220, 0.3);
      setTimeout(() => setError(''), 3000);
      return;
    }

    playBeep(660, 0.1);
    setError('');
    setIsBiddingInFlight(true);

    setOptimisticState({
      ...displayAuctionState,
      currentBid: nextBidAmount,
      highBidderId: user?.uid,
      highBidderName: user?.displayName || 'Manager',
      highBidderTeamId: team?.teamId,
      timerEndsAt: getSyncedTime() + (currentAuction?.settings?.bidTimer || 10) * 1000,
    });

    try {
      await placeBid(nextBidAmount);
    } catch (err) {
      setOptimisticState(null);
      setError(err?.message || 'Bid failed');
      playBeep(220, 0.3);
      setTimeout(() => setError(''), 3000);
    } finally {
      setIsBiddingInFlight(false);
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (banError) {
    return (
      <div className="min-h-screen bg-[#060B19] flex items-center justify-center p-6 text-white font-sans">
        <div className="max-w-md w-full bg-[#0B1224] border border-white/10 p-8 rounded-2xl text-center shadow-2xl">
          <ShieldAlert size={36} className="text-red-400 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-extrabold uppercase mb-2 text-red-400">
            Access Denied
          </h1>
          <p className="text-slate-400 text-xs mb-6">{banError}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-[#D4AF37] text-[#060B19] font-bold uppercase text-xs rounded-xl cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!user && !loading) return <PageLoader />;
  if (!serverReady || loading) return <PageLoader />;

  if (!spectateMode && !team && !loading && user) {
    const takenTeamIds = new Set(roomTeams.map((t) => t.teamId));
    (currentAuction?.players || []).forEach((p) => {
      if (p.team) takenTeamIds.add(p.team);
    });

    const handleQuickJoin = async (selectedTeam) => {
      if (joiningTeam) return;
      setJoiningTeam(selectedTeam.id);
      try {
        await joinRoomDb(
          id,
          user.uid,
          { name: user.displayName || 'Manager', team: selectedTeam.id },
          server
        );
      } catch {
        setError('Failed to join that franchise.');
        setTimeout(() => setError(''), 3000);
        setJoiningTeam(null);
      }
    };

    return (
      <div className="h-screen-safe bg-[#060B19] text-white flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="max-w-xl w-full bg-[#0B1224] border border-white/10 rounded-2xl p-6 sm:p-8">
          <div className="w-12 h-12 bg-[#D4AF37]/15 border border-[#D4AF37]/30 rounded-xl flex items-center justify-center text-[#F5C451] mx-auto mb-4">
            <Gavel size={24} />
          </div>
          <h2 className="font-display text-3xl font-extrabold uppercase mb-1">Claim Franchise</h2>
          <p className="text-slate-400 text-xs mb-6">
            Select an available franchise to bid in the live auction.
          </p>

          <div className="grid grid-cols-5 gap-2.5 mb-6">
            {TEAMS.map((t) => {
              const isTaken = takenTeamIds.has(t.id);
              const isJoining = joiningTeam === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => !isTaken && handleQuickJoin(t)}
                  disabled={isTaken || !!joiningTeam}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isJoining
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15'
                      : isTaken
                      ? 'opacity-25 border-white/5 cursor-not-allowed'
                      : 'bg-[#060B19]/60 border-white/[0.08] hover:border-[#D4AF37]/50'
                  }`}
                >
                  <div className="w-9 h-9 p-1 mb-1">
                    <img src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="text-[10px] font-bold">
                    {isJoining ? '...' : isTaken ? 'Taken' : t.id}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setSpectateMode(true)}
              className="px-5 py-2.5 bg-[#101A33] border border-white/10 text-blue-300 font-semibold text-xs rounded-xl cursor-pointer"
            >
              Spectator Mode
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-[#060B19] border border-white/10 text-slate-400 font-semibold text-xs rounded-xl cursor-pointer"
            >
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen-safe bg-transparent text-white flex flex-col items-center overflow-hidden font-sans">
      <AuctionNavbar
        id={id}
        copied={copied}
        copyRoomId={copyRoomId}
        spectateMode={spectateMode}
        currentAuction={currentAuction}
        team={team}
        isAdmin={isAdmin}
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        setShowHostDesk={setShowHostDesk}
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        navigate={navigate}
      />

      <main className="w-full flex-1 flex flex-col min-h-0 overflow-hidden relative pb-14 md:pb-0">
        {activeScreen === 'arena' && (
          <ArenaView
            currentPlayer={currentPlayer}
            displayAuctionState={displayAuctionState}
            team={team}
            currentAuction={currentAuction}
            user={user}
            spectateMode={spectateMode}
            isTimerPaused={isTimerPaused}
            inLastCall={inLastCall}
            secondsRemaining={secondsRemaining}
            timerPercent={timerPercent}
            nextBidAmount={nextBidAmount}
            handleBid={handleBid}
            isBiddingInFlight={isBiddingInFlight}
          />
        )}

        {activeScreen === 'squads' && (
          <SquadsView
            roomTeams={roomTeams}
            currentAuction={currentAuction}
            user={user}
            liveTeamRatings={liveTeamRatings}
            selectedTeamId={selectedTeamId}
            setSelectedTeamId={setSelectedTeamId}
          />
        )}

        {activeScreen === 'catalog' && (
          <CatalogView
            playerCategories={playerCategories}
            activeOverlayTab={activeOverlayTab}
            setActiveOverlayTab={setActiveOverlayTab}
          />
        )}

        {activeScreen === 'war-room' && <WarRoomView messages={messages} roomId={id} />}
      </main>

      {isAdmin && (
        <HostDeskDrawer
          isOpen={showHostDesk}
          onClose={() => setShowHostDesk(false)}
          displayAuctionState={displayAuctionState}
          currentAuction={currentAuction}
          id={id}
          pauseAuction={pauseAuction}
          resumeAuction={resumeAuction}
          setShowEndConfirm={setShowEndConfirm}
          updateRoomSettings={updateRoomSettings}
          kickPlayer={kickPlayer}
          setError={setError}
        />
      )}

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="fixed top-16 right-4 z-[100] ipl-glass p-5 rounded-2xl shadow-2xl w-80"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08]">
              <span className="text-xs font-bold text-white">Audio & Voice Settings</span>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F5C451]">Voice Auctioneer</span>
                <button
                  onClick={() => setIsTtsEnabled(!isTtsEnabled)}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                    isTtsEnabled ? 'bg-[#D4AF37]' : 'bg-white/15'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-[#060B19] transition-transform ${
                      isTtsEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className={isTtsEnabled ? 'space-y-1' : 'opacity-40 pointer-events-none space-y-1'}>
                <div className="flex justify-between text-[11px] font-medium text-slate-400">
                  <span>Speed</span>
                  <span className="font-mono">{ttsSpeed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.50"
                  step="0.05"
                  value={ttsSpeed}
                  onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
                  className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg cursor-pointer"
                />
              </div>

              {availableVoices.length > 0 && isTtsEnabled && (
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Voice
                  </label>
                  <select
                    value={selectedVoiceName}
                    onChange={(e) => setSelectedVoiceName(e.target.value)}
                    className="w-full bg-[#060B19] border border-white/10 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                  >
                    {availableVoices.map((v) => (
                      <option key={v.name} value={v.name} className="bg-[#060B19] text-white">
                        {getVoiceLabel(v.name)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">Sound Effects &amp; Anthems</span>
                  <button
                    onClick={() => updateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled })}
                    className={`w-10 h-5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                      settings.soundEffectsEnabled ? 'bg-[#D4AF37]' : 'bg-white/15'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#060B19] transition-transform ${
                        settings.soundEffectsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">Celebration Confetti</span>
                  <button
                    onClick={() => updateSettings({ confettiEnabled: !settings.confettiEnabled })}
                    className={`w-10 h-5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                      settings.confettiEnabled ? 'bg-[#D4AF37]' : 'bg-white/15'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#060B19] transition-transform ${
                        settings.confettiEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-16 md:bottom-8 bg-red-500/15 border border-red-500/40 px-4 py-2.5 rounded-xl flex items-center gap-2 text-red-300 font-semibold text-xs z-[130]"
          >
            <AlertCircle size={14} />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={showEndConfirm}
        title="End Auction?"
        description="Are you sure you want to end this auction? All teams and final squads will be saved permanently."
        confirmLabel={isEnding ? 'Ending...' : 'End Auction'}
        cancelLabel="Cancel"
        loading={isEnding}
        onConfirm={async () => {
          setIsEnding(true);
          try {
            await endAuction(id);
          } catch {
            setError('Failed to end auction.');
            setTimeout(() => setError(''), 3000);
            setIsEnding(false);
          }
        }}
        onCancel={() => setShowEndConfirm(false)}
      />
    </div>
  );
};

export default AuctionRoom;
