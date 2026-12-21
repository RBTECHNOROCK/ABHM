// frontend/src/lib/auth-server.ts
import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  scopeLevel?: string;
  scopeId?: string;
}

const BACKEND = (
  process.env.BACKEND_URL ?? process.env.API_PROXY_TARGET ?? "http://localhost:5001"
).replace(/\/+$/, "");

export async function getServerUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  try {
    const res = await fetch(`${BACKEND}/api/v1/auth/me`, {
      headers: { cookie: cookieStore.toString() },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}