import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_USER_SETTINGS,
  USER_SETTINGS_STORAGE_KEY,
  loadUserSettings,
  resetUserSettings,
  sanitizeUserSettings,
  saveUserSettings,
} from '../src/lib/userSettings.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

test('sanitizeUserSettings keeps valid values and falls back on invalid inputs', () => {
  const clean = sanitizeUserSettings({
    defaultTeam: 'CSK',
    defaultAuctionType: 'sprint5',
    defaultHostingType: 'hotspot',
    defaultIsPublic: false,
    ttsEnabled: false,
    ttsSpeed: 1.35,
    ttsVoiceName: 'Neerja',
    soundEffectsEnabled: false,
    confettiEnabled: false,
    autoStartTour: false,
    tourCompleted: true,
  });

  assert.deepEqual(clean, {
    defaultTeam: 'CSK',
    defaultAuctionType: 'sprint5',
    defaultHostingType: 'hotspot',
    defaultIsPublic: false,
    ttsEnabled: false,
    ttsSpeed: 1.35,
    ttsVoiceName: 'Neerja',
    soundEffectsEnabled: false,
    confettiEnabled: false,
    autoStartTour: false,
    tourCompleted: true,
  });

  const fallback = sanitizeUserSettings({
    defaultTeam: 'INVALID',
    defaultAuctionType: 'turbo',
    defaultHostingType: 'bluetooth',
    defaultIsPublic: 'yes',
    ttsSpeed: 99,
    ttsEnabled: 'true',
  });

  assert.equal(fallback.defaultTeam, DEFAULT_USER_SETTINGS.defaultTeam);
  assert.equal(fallback.defaultAuctionType, DEFAULT_USER_SETTINGS.defaultAuctionType);
  assert.equal(fallback.defaultHostingType, DEFAULT_USER_SETTINGS.defaultHostingType);
  assert.equal(fallback.defaultIsPublic, DEFAULT_USER_SETTINGS.defaultIsPublic);
  assert.equal(fallback.ttsSpeed, 1.5);
  assert.equal(fallback.ttsEnabled, DEFAULT_USER_SETTINGS.ttsEnabled);
});

test('loadUserSettings handles missing or malformed JSON safely', () => {
  const emptyStorage = createMemoryStorage();
  assert.deepEqual(loadUserSettings(emptyStorage), DEFAULT_USER_SETTINGS);

  const corruptStorage = createMemoryStorage({
    [USER_SETTINGS_STORAGE_KEY]: '{not-json',
  });
  assert.deepEqual(loadUserSettings(corruptStorage), DEFAULT_USER_SETTINGS);
});

test('saveUserSettings and resetUserSettings persist sanitized state', () => {
  const storage = createMemoryStorage();
  const saved = saveUserSettings({ defaultTeam: 'RCB', ttsSpeed: 0.5 }, storage);

  assert.equal(saved.defaultTeam, 'RCB');
  assert.equal(saved.ttsSpeed, 0.75);

  const reloaded = loadUserSettings(storage);
  assert.equal(reloaded.defaultTeam, 'RCB');
  assert.equal(reloaded.ttsSpeed, 0.75);

  const reset = resetUserSettings(storage);
  assert.deepEqual(reset, DEFAULT_USER_SETTINGS);
  assert.deepEqual(loadUserSettings(storage), DEFAULT_USER_SETTINGS);
});
