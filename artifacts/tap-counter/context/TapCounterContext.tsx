import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type HistoryItem = {
  id: string;
  count: number;
  date: string;
  time: string;
};

export type AppSettings = {
  vibrationEnabled: boolean;
  animationEnabled: boolean;
  darkMode: boolean;
};

type TapCounterContextValue = {
  count: number;
  history: HistoryItem[];
  settings: AppSettings;
  isHydrated: boolean;
  increment: () => void;
  resetCounter: () => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
  setVibrationEnabled: (enabled: boolean) => void;
  setAnimationEnabled: (enabled: boolean) => void;
  setDarkMode: (enabled: boolean) => void;
};

const STORAGE_KEYS = {
  count: '@tap-counter/count',
  history: '@tap-counter/history',
  settings: '@tap-counter/settings',
} as const;

const defaultSettings: AppSettings = {
  vibrationEnabled: true,
  animationEnabled: true,
  darkMode: true,
};

const TapCounterContext = createContext<TapCounterContextValue | null>(null);

function formatDate(date: Date) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
    date.getDate(),
  ).padStart(2, '0')}/${date.getFullYear()}`;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function TapCounterProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.count),
      AsyncStorage.getItem(STORAGE_KEYS.history),
      AsyncStorage.getItem(STORAGE_KEYS.settings),
    ]).then(([storedCount, storedHistory, storedSettings]) => {
      if (!mounted) return;
      try {
        setCount(storedCount ? Number(storedCount) || 0 : 0);
        setHistory(storedHistory ? JSON.parse(storedHistory) : []);
        setSettings(
          storedSettings
            ? { ...defaultSettings, ...JSON.parse(storedSettings) }
            : defaultSettings,
        );
      } catch {
        setCount(0);
        setHistory([]);
        setSettings(defaultSettings);
      }
      setIsHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.count, String(count)),
      AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history)),
      AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)),
    ]);
  }, [count, history, settings, isHydrated]);

  const increment = useCallback(() => {
    setCount((current) => current + 1);
  }, []);

  const resetCounter = useCallback(() => {
    setCount((current) => {
      if (current > 0) {
        const now = new Date();
        setHistory((items) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            count: current,
            date: formatDate(now),
            time: formatTime(now),
          },
          ...items,
        ]);
      }
      return 0;
    });
  }, []);

  const deleteHistoryItem = useCallback((id: string) => {
    setHistory((items) => items.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const value = useMemo(
    () => ({
      count,
      history,
      settings,
      isHydrated,
      increment,
      resetCounter,
      deleteHistoryItem,
      clearHistory,
      setVibrationEnabled: (enabled: boolean) =>
        setSettings((current) => ({ ...current, vibrationEnabled: enabled })),
      setAnimationEnabled: (enabled: boolean) =>
        setSettings((current) => ({ ...current, animationEnabled: enabled })),
      setDarkMode: (enabled: boolean) =>
        setSettings((current) => ({ ...current, darkMode: enabled })),
    }),
    [
      count,
      history,
      settings,
      isHydrated,
      increment,
      resetCounter,
      deleteHistoryItem,
      clearHistory,
    ],
  );

  return (
    <TapCounterContext.Provider value={value}>
      {children}
    </TapCounterContext.Provider>
  );
}

export function useTapCounter() {
  const value = useContext(TapCounterContext);
  if (!value) {
    throw new Error('useTapCounter must be used within TapCounterProvider');
  }
  return value;
}