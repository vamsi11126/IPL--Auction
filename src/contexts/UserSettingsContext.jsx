import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_USER_SETTINGS,
  USER_SETTINGS_STORAGE_KEY,
  loadUserSettings,
  resetUserSettings,
  saveUserSettings,
} from '../lib/userSettings';

const UserSettingsContext = createContext({
  settings: DEFAULT_USER_SETTINGS,
  updateSettings: () => {},
  resetSettings: () => {},
});

export const useUserSettings = () => useContext(UserSettingsContext);

export const UserSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => loadUserSettings());

  const updateSettings = useCallback((updater) => {
    setSettings((prev) => {
      const patch = typeof updater === 'function' ? updater(prev) : updater;
      return saveUserSettings({ ...prev, ...patch });
    });
  }, []);

  const resetSettings = useCallback(() => {
    const fresh = resetUserSettings();
    setSettings(fresh);
    return fresh;
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === USER_SETTINGS_STORAGE_KEY) {
        setSettings(loadUserSettings());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <UserSettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </UserSettingsContext.Provider>
  );
};
