import { z } from "zod";

const apiUrlSchema = z
  .url()
  .transform((value) => value.replace(/\/+$/, ""))
  .default("http://localhost:5000/api");

const authOriginSchema = z
  .url()
  .transform((value) => new URL(value).origin)
  .default("http://localhost:5000");

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: apiUrlSchema,
  NEXT_PUBLIC_BETTER_AUTH_URL: authOriginSchema,
});

/**
 * Only NEXT_PUBLIC_* variables belong here, referenced by direct property
 * access so Next.js inlines them into client bundles. Never add secrets.
 */
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_BETTER_AUTH_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
