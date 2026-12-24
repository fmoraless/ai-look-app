import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type OnboardingSelections = {
  styles: string[];
  colors: string[];
  occasions: string[];
};

type OnboardingKey = keyof OnboardingSelections;

type OnboardingContextValue = {
  selections: OnboardingSelections;
  toggle: (key: OnboardingKey, id: string) => void;
  reset: () => void;
};

const empty: OnboardingSelections = { styles: [], colors: [], occasions: [] };

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [selections, setSelections] = useState(empty);

  const toggle = useCallback((key: OnboardingKey, id: string) => {
    setSelections((current) => ({
      ...current,
      [key]: current[key].includes(id)
        ? current[key].filter((item) => item !== id)
        : [...current[key], id],
    }));
  }, []);

  const reset = useCallback(() => setSelections(empty), []);

  const value = useMemo(
    () => ({ selections, toggle, reset }),
    [selections, toggle, reset],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }
  return context;
}
