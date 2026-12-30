"use client";

import { createAuthClient } from "better-auth/react";
import { publicEnv } from "@/lib/env";

/**
 * BetterAuth browser client, prepared in Phase 01 for the Phase 02 auth flows.
 * - Talks to the Express API origin through BetterAuth's /api/auth handler.
 * - Sends session cookies with credentialed requests.
 */
export const authClient = createAuthClient({
  baseURL: publicEnv.NEXT_PUBLIC_BETTER_AUTH_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;

/** BetterAuth session cookie names the API may set (HTTP local vs HTTPS prod). */
export const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;
