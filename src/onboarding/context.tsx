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
  // True once the user has finished the three onboarding steps.
  completed: boolean;
  toggle: (key: OnboardingKey, id: string) => void;
  markCompleted: () => void;
  reset: () => void;
};

const empty: OnboardingSelections = { styles: [], colors: [], occasions: [] };

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

// Holds onboarding choices in memory until the user signs up or logs in;
// they are saved to the server at that point (see useFinishAuth).
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [selections, setSelections] = useState(empty);
  const [completed, setCompleted] = useState(false);

  const toggle = useCallback((key: OnboardingKey, id: string) => {
    setSelections((current) => ({
      ...current,
      [key]: current[key].includes(id)
        ? current[key].filter((item) => item !== id)
        : [...current[key], id],
    }));
  }, []);

  const markCompleted = useCallback(() => setCompleted(true), []);

  const reset = useCallback(() => {
    setSelections(empty);
    setCompleted(false);
  }, []);

  const value = useMemo(
    () => ({ selections, completed, toggle, markCompleted, reset }),
    [selections, completed, toggle, markCompleted, reset],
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
