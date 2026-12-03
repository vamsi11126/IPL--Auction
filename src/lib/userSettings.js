import { TEAMS } from '../data/teams.js';

export const USER_SETTINGS_STORAGE_KEY = 'ipl-auction:user-settings';

export const VALID_TEAM_IDS = new Set(TEAMS.map((t) => t.id));
export const VALID_AUCTION_TYPES = new Set(['mega', 'mini', 'sprint8', 'sprint5']);
export const VALID_HOSTING_TYPES = new Set(['cloud', 'hotspot']);

export const DEFAULT_USER_SETTINGS = Object.freeze({
  defaultTeam: 'MI',
  defaultAuctionType: 'mega',
  defaultHostingType: 'cloud',
  defaultIsPublic: true,
  ttsEnabled: true,
  ttsSpeed: 1.1,
  ttsVoiceName: '',
  soundEffectsEnabled: true,
  confettiEnabled: true,
  autoStartTour: true,
  tourCompleted: false,
});

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num * 100) / 100));
}

/**
 * Sanitize and merge partial user settings against defaults.
 */
export function sanitizeUserSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};

  return {
    defaultTeam: VALID_TEAM_IDS.has(input.defaultTeam)
      ? input.defaultTeam
      : DEFAULT_USER_SETTINGS.defaultTeam,
    defaultAuctionType: VALID_AUCTION_TYPES.has(input.defaultAuctionType)
      ? input.defaultAuctionType
      : DEFAULT_USER_SETTINGS.defaultAuctionType,
    defaultHostingType: VALID_HOSTING_TYPES.has(input.defaultHostingType)
      ? input.defaultHostingType
      : DEFAULT_USER_SETTINGS.defaultHostingType,
    defaultIsPublic:
      typeof input.defaultIsPublic === 'boolean'
        ? input.defaultIsPublic
        : DEFAULT_USER_SETTINGS.defaultIsPublic,
    ttsEnabled:
      typeof input.ttsEnabled === 'boolean'
        ? input.ttsEnabled
        : DEFAULT_USER_SETTINGS.ttsEnabled,
    ttsSpeed: clampNumber(input.ttsSpeed, 0.75, 1.5, DEFAULT_USER_SETTINGS.ttsSpeed),
    ttsVoiceName:
      typeof input.ttsVoiceName === 'string'
        ? input.ttsVoiceName.slice(0, 120)
        : DEFAULT_USER_SETTINGS.ttsVoiceName,
    soundEffectsEnabled:
      typeof input.soundEffectsEnabled === 'boolean'
        ? input.soundEffectsEnabled
        : DEFAULT_USER_SETTINGS.soundEffectsEnabled,
    confettiEnabled:
      typeof input.confettiEnabled === 'boolean'
        ? input.confettiEnabled
        : DEFAULT_USER_SETTINGS.confettiEnabled,
    autoStartTour:
      typeof input.autoStartTour === 'boolean'
        ? input.autoStartTour
        : DEFAULT_USER_SETTINGS.autoStartTour,
    tourCompleted:
      typeof input.tourCompleted === 'boolean'
        ? input.tourCompleted
        : DEFAULT_USER_SETTINGS.tourCompleted,
  };
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function loadUserSettings(storage) {
  const target = resolveStorage(storage);
  if (!target) return { ...DEFAULT_USER_SETTINGS };
  try {
    const raw = target.getItem(USER_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_USER_SETTINGS };
    return sanitizeUserSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_USER_SETTINGS };
  }
}

export function saveUserSettings(settings, storage) {
  const sanitized = sanitizeUserSettings(settings);
  const target = resolveStorage(storage);
  if (target) {
    try {
      target.setItem(USER_SETTINGS_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
  return sanitized;
}

export function resetUserSettings(storage) {
  return saveUserSettings({ ...DEFAULT_USER_SETTINGS }, storage);
}
