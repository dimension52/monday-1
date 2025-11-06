import { useState, useEffect, useCallback } from 'react';
import { useMondayContext } from '../../context/MondayContextProvider';

const SETTINGS_KEY_PREFIX = 'interaction_dashboard_settings_v2';
const SETTINGS_VERSION = 2;

const DEFAULT_SETTINGS = {
  individualsBoardId: '',
  organisationsBoardId: '',
  lastContactedColumnId: '',
  interactionToIndividualColumnId: '',
  individualToOrganisationColumnId: '',
  interactionToOrganisationColumnId: '',
  version: SETTINGS_VERSION
};

/**
 * Get board-specific storage key
 * @param {string} boardId - Board ID to create key for
 * @returns {string} - Storage key
 */
const getStorageKey = (boardId) => {
  return `${SETTINGS_KEY_PREFIX}_board_${boardId}`;
};

/**
 * Custom hook for managing app settings
 * Handles board IDs configuration and localStorage persistence
 * Settings are now board-specific - each board instance has its own settings
 */
const useAppSettings = () => {
  const { context } = useMondayContext();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Load settings from localStorage on mount or when board changes
  useEffect(() => {
    if (!context?.boardId) {
      setLoading(false);
      return;
    }

    const storageKey = getStorageKey(context.boardId);
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        
        // Validate version and structure
        if (parsed.version === SETTINGS_VERSION && parsed.individualsBoardId && parsed.organisationsBoardId) {
          // Ensure new settings exist (for backward compatibility)
          if (!parsed.lastContactedColumnId) {
            parsed.lastContactedColumnId = DEFAULT_SETTINGS.lastContactedColumnId;
          }
          if (!parsed.interactionToIndividualColumnId) {
            parsed.interactionToIndividualColumnId = DEFAULT_SETTINGS.interactionToIndividualColumnId;
          }
          if (!parsed.individualToOrganisationColumnId) {
            parsed.individualToOrganisationColumnId = DEFAULT_SETTINGS.individualToOrganisationColumnId;
          }
          if (parsed.interactionToOrganisationColumnId === undefined) {
            parsed.interactionToOrganisationColumnId = DEFAULT_SETTINGS.interactionToOrganisationColumnId;
          }
          setSettings(parsed);
        } else {
          // Invalid or outdated settings, use defaults
          localStorage.setItem(storageKey, JSON.stringify(DEFAULT_SETTINGS));
        }
      } else {
        // No settings found, save defaults
        localStorage.setItem(storageKey, JSON.stringify(DEFAULT_SETTINGS));
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  }, [context?.boardId]);

  // Save settings to localStorage
  const saveSettings = useCallback((newSettings) => {
    if (!context?.boardId) {
      console.error('Cannot save settings: no board context');
      return false;
    }

    const storageKey = getStorageKey(context.boardId);
    
    try {
      const settingsToSave = {
        ...newSettings,
        version: SETTINGS_VERSION
      };
      
      localStorage.setItem(storageKey, JSON.stringify(settingsToSave));
      setSettings(settingsToSave);
      return true;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  }, [context?.boardId]);

  // Update individual settings
  const updateIndividualsBoardId = useCallback((boardId) => {
    saveSettings({ ...settings, individualsBoardId: boardId });
  }, [settings, saveSettings]);

  const updateOrganisationsBoardId = useCallback((boardId) => {
    saveSettings({ ...settings, organisationsBoardId: boardId });
  }, [settings, saveSettings]);

  const updateLastContactedColumnId = useCallback((columnId) => {
    saveSettings({ ...settings, lastContactedColumnId: columnId });
  }, [settings, saveSettings]);

  // Reset to defaults
  const resetToDefaults = useCallback(() => {
    saveSettings(DEFAULT_SETTINGS);
  }, [saveSettings]);

  return {
    settings,
    loading,
    saveSettings,
    updateIndividualsBoardId,
    updateOrganisationsBoardId,
    updateLastContactedColumnId,
    resetToDefaults
  };
};

export default useAppSettings;