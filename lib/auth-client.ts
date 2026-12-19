import { createAuthClient } from "better-auth/react"

// Same-origin: BetterAuth is served by this Next.js app under /api/auth.
export const authClient = createAuthClient()

export const { signIn, signUp, signOut, useSession } = authClient
