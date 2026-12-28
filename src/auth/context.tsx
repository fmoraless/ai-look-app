import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  signInWithEmail,
  signInWithGoogle,
  signOutRemote,
  signUpWithEmail,
  type AuthUser,
} from "@/auth/client";
import { clearToken, getStoredToken, storeToken } from "@/auth/session-store";
import { apiFetch } from "@/lib/api";

export type Profile = {
  styles: string[];
  colors: string[];
  occasions: string[];
  onboardedAt: string | null;
};

type Status = "loading" | "signedOut" | "signedIn";

type AuthContextValue = {
  status: Status;
  user: AuthUser | null;
  profile: Profile | null;
  // Each sign-in returns the profile so the screen can decide where to go next.
  // signUp returns null when the account must verify its email first.
  signUp: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<Profile | null>;
  signIn: (input: { email: string; password: string }) => Promise<Profile>;
  signInWithGoogle: () => Promise<Profile | null>;
  signOut: () => Promise<void>;
  saveOnboarding: (
    input: Pick<Profile, "styles" | "colors" | "occasions">,
  ) => Promise<void>;
  // Bearer token for this app's API routes. Null when signed out.
  getToken: () => string | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type MeResponse = { user: AuthUser; profile: Profile };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  // A ref, not state: callers can save right after signing in, before React re-renders.
  const tokenRef = useRef<string | null>(null);

  const applySession = useCallback(async (sessionToken: string) => {
    const me = await apiFetch<MeResponse>("/api/me", { token: sessionToken });
    await storeToken(sessionToken);
    tokenRef.current = sessionToken;
    setUser(me.user);
    setProfile(me.profile);
    setStatus("signedIn");
    return me.profile;
  }, []);

  // Restore a saved session on launch. An expired token is discarded.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await getStoredToken();
      if (!stored) {
        if (!cancelled) setStatus("signedOut");
        return;
      }
      try {
        await applySession(stored);
      } catch {
        await clearToken();
        if (!cancelled) setStatus("signedOut");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applySession]);

  const signUp = useCallback<AuthContextValue["signUp"]>(
    async (input) => {
      const result = await signUpWithEmail(input);
      if (!result.token) return null;
      return applySession(result.token);
    },
    [applySession],
  );

  const signIn = useCallback<AuthContextValue["signIn"]>(
    async (input) => {
      const result = await signInWithEmail(input);
      if (!result.token)
        throw new Error("Check your email to verify your account.");
      return applySession(result.token);
    },
    [applySession],
  );

  const signInGoogle = useCallback<
    AuthContextValue["signInWithGoogle"]
  >(async () => {
    const sessionToken = await signInWithGoogle();
    if (!sessionToken) return null;
    return applySession(sessionToken);
  }, [applySession]);

  const signOut = useCallback(async () => {
    const token = tokenRef.current;
    if (token) {
      // Local sign-out still succeeds if the server call fails.
      await signOutRemote(token).catch(() => undefined);
    }
    await clearToken();
    tokenRef.current = null;
    setUser(null);
    setProfile(null);
    setStatus("signedOut");
  }, []);

  const saveOnboarding = useCallback<AuthContextValue["saveOnboarding"]>(
    async (input) => {
      const token = tokenRef.current;
      if (!token) throw new Error("Sign in to save your preferences.");
      const saved = await apiFetch<Profile>("/api/onboarding", {
        method: "PUT",
        body: input,
        token,
      });
      setProfile(saved);
    },
    [],
  );

  const getToken = useCallback(() => tokenRef.current, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile,
      signUp,
      signIn,
      signInWithGoogle: signInGoogle,
      signOut,
      saveOnboarding,
      getToken,
    }),
    [
      status,
      user,
      profile,
      signUp,
      signIn,
      signInGoogle,
      signOut,
      saveOnboarding,
      getToken,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
