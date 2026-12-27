// Calls to this app's own backend routes (src/app/api/*+api.ts).
// On native dev builds, set EXPO_PUBLIC_API_ORIGIN to the dev server URL
// (for example http://192.168.1.20:8081). Leave it empty on web.
const ORIGIN = process.env.EXPO_PUBLIC_API_ORIGIN ?? "";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  init: { method?: string; body?: unknown; token: string },
): Promise<T> {
  const res = await fetch(`${ORIGIN}${path}`, {
    method: init.method ?? "GET",
    headers: {
      authorization: `Bearer ${init.token}`,
      "content-type": "application/json",
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok)
    throw new ApiError(data.message ?? `Error ${res.status}`, res.status);
  return data;
}
