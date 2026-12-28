import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/auth/context";
import type { ClosetItem } from "@/closet/types";
import { apiFetch } from "@/lib/api";

type LoadStatus = "idle" | "loading" | "ready" | "error";

type ClosetContextValue = {
  items: ClosetItem[];
  status: LoadStatus;
  refresh: () => Promise<void>;
  // Adds garments the server already saved, so the wardrobe updates without a reload.
  addItems: (saved: ClosetItem[]) => void;
  failed: boolean;
};

const ClosetContext = createContext<ClosetContextValue | null>(null);

// Holds the signed-in user's garments. Loads on sign-in; signing out hides them.
export function ClosetProvider({ children }: { children: ReactNode }) {
  const { status: authStatus, getToken } = useAuth();
  const [loaded, setLoaded] = useState<{
    userToken: string;
    items: ClosetItem[];
  } | null>(null);
  const [status, setStatus] = useState<LoadStatus>("idle");
  const [failed, setFailed] = useState(false);

  // Each request writes state only when it settles, so a stale response cannot
  // overwrite a newer one.
  const requestItems = useCallback(
    (token: string) =>
      apiFetch<{ items: ClosetItem[] }>("/api/closet/items", { token }).then(
        ({ items }) => ({ userToken: token, items }),
      ),
    [],
  );

  useEffect(() => {
    const token = authStatus === "signedIn" ? getToken() : null;
    if (!token) return;
    let cancelled = false;
    requestItems(token)
      .then((result) => {
        if (cancelled) return;
        setLoaded(result);
        setFailed(false);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          setStatus("error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authStatus, getToken, requestItems]);

  // For the retry button: shows the loading state, then loads again.
  const refresh = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setStatus("loading");
    try {
      setLoaded(await requestItems(token));
      setFailed(false);
      setStatus("ready");
    } catch {
      setFailed(true);
      setStatus("error");
    }
  }, [getToken, requestItems]);

  const addItems = useCallback((saved: ClosetItem[]) => {
    setLoaded((current) => ({
      userToken: current?.userToken ?? "",
      items: [...saved, ...(current?.items ?? [])],
    }));
    setStatus("ready");
    setFailed(false);
  }, []);

  const value = useMemo<ClosetContextValue>(() => {
    // Signed out: nothing from the last account is shown.
    const signedIn = authStatus === "signedIn";
    return {
      items: signedIn ? (loaded?.items ?? []) : [],
      status: signedIn ? status : "idle",
      refresh,
      addItems,
      failed: signedIn && failed,
    };
  }, [authStatus, loaded, status, failed, refresh, addItems]);

  return (
    <ClosetContext.Provider value={value}>{children}</ClosetContext.Provider>
  );
}

export function useCloset() {
  const context = useContext(ClosetContext);
  if (!context) throw new Error("useCloset must be used inside ClosetProvider");
  return context;
}
