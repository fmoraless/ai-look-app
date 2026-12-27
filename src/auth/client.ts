import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

// Public values only. The publishable key is designed for browser and mobile code.
const AUTH_URL = process.env.EXPO_PUBLIC_AUTH_URL ?? "";
const PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_AUTH_PUBLISHABLE_KEY ?? "";

export type AuthUser = { id: string; email: string; name?: string };
export type AuthResult = { token: string | null; user: AuthUser | null };

async function authRequest<T>(
  path: string,
  init: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  if (!AUTH_URL || !PUBLISHABLE_KEY) {
    throw new Error(
      "Auth is not configured. Check EXPO_PUBLIC_AUTH_* in .env.local.",
    );
  }
  const res = await fetch(`${AUTH_URL}${path}`, {
    method: init.method ?? "POST",
    headers: {
      "x-api-key": PUBLISHABLE_KEY,
      "content-type": "application/json",
      ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(data.message ?? `Auth error ${res.status}`);
  return data;
}

export function signUpWithEmail(input: {
  name: string;
  email: string;
  password: string;
}) {
  return authRequest<AuthResult>("/sign-up/email", { body: input });
}

export function signInWithEmail(input: { email: string; password: string }) {
  return authRequest<AuthResult>("/sign-in/email", { body: input });
}

export function signOutRemote(token: string) {
  return authRequest<unknown>("/sign-out", { token });
}

// CloudHike only accepts http(s) return sites (http just for localhost), so Auth
// returns the user to CALLBACK_URL, a web page in this app (src/app/auth-callback.tsx).
// That page forwards the token to the app's own scheme, which the session captures.
const CALLBACK_URL = process.env.EXPO_PUBLIC_AUTH_CALLBACK_URL ?? "";

// Google opens the browser on CloudHike's social endpoint. The token comes back in
// the URL fragment (#token=...) on the app's scheme.
export async function signInWithGoogle(): Promise<string | null> {
  if (!AUTH_URL || !CALLBACK_URL) {
    throw new Error(
      "Google sign-in is not configured. Check EXPO_PUBLIC_AUTH_CALLBACK_URL.",
    );
  }
  // The bridge page needs the exact URL this session listens for. Linking.createURL
  // gives ailookapp://... in a development build and exp://... in Expo Go, so pass it
  // along in the query string instead of hardcoding a scheme in the web page.
  const appReturn = Linking.createURL("auth-callback");
  const separator = CALLBACK_URL.includes("?") ? "&" : "?";
  const bridge = `${CALLBACK_URL}${separator}app=${encodeURIComponent(appReturn)}`;
  const start = `${AUTH_URL}/social/google?to=${encodeURIComponent(bridge)}`;

  const result = await WebBrowser.openAuthSessionAsync(start, appReturn);
  if (result.type !== "success") return null;

  const fragment = result.url.split("#")[1] ?? "";
  const params = new URLSearchParams(fragment);
  const error = params.get("error");
  if (error) throw new Error(error);
  return params.get("token");
}
