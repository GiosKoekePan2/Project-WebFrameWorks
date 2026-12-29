import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useEffect, useState } from "react";

export interface AppSettings {
  voiceCoach: boolean;
  stepGoal: number;
  trainingDays: number[];
  calendarEventIds: string[];
}

const defaultSettings: AppSettings = {
  voiceCoach: true,
  stepGoal: 8000,
  trainingDays: [],
  calendarEventIds: [],
};

export interface ISettingsContext {
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
}

export const SettingsContext = createContext<ISettingsContext>({
  settings: defaultSettings,
  updateSettings: () => {},
});

const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem("settings");
        if (saved !== null) {
          setSettings({ ...defaultSettings, ...JSON.parse(saved) });
        }
      } catch (error) {
        console.log("Loading settings failed", error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem("settings", JSON.stringify(settings));
  }, [settings, loading]);

  const updateSettings = (changes: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...changes }));
  };

  return (
    <SettingsContext
      value={{ settings: settings, updateSettings: updateSettings }}
    >
      {children}
    </SettingsContext>
  );
};

export default SettingsProvider;
