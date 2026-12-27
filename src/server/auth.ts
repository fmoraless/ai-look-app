// Server-side session check against CloudHike Auth. Route handlers call this
// with the browser's Bearer token and trust only the user id Auth returns.

export type SessionUser = { id: string; email: string; name: string };

export async function getSessionUser(
  request: Request,
): Promise<SessionUser | null> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;

  const authUrl = process.env.AUTH_URL;
  const publishableKey = process.env.AUTH_PUBLISHABLE_KEY;
  if (!authUrl || !publishableKey) {
    throw new Error("AUTH_URL and AUTH_PUBLISHABLE_KEY must be set.");
  }

  const res = await fetch(`${authUrl}/get-session`, {
    headers: { "x-api-key": publishableKey, authorization },
  });
  if (!res.ok) return null;

  const body = (await res.json().catch(() => null)) as {
    user?: { id?: string; email?: string; name?: string };
  } | null;
  const user = body?.user;
  if (!user?.id || !user.email) return null;

  return { id: user.id, email: user.email, name: user.name ?? "" };
}
