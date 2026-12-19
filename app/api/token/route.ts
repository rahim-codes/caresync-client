import { auth } from "@/lib/auth"
import { SignJWT } from "jose"
import { headers } from "next/headers"

const TOKEN_TTL_SECONDS = 15 * 60

/**
 * Exchanges the BetterAuth session cookie for a short-lived HS256 JWT that the
 * Express API verifies with the shared JWT_SECRET.
 */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return Response.json({ token: null, message: "Not signed in" }, { status: 401 })
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    return Response.json({ token: null, message: "JWT_SECRET is not configured" }, { status: 500 })
  }

  const user = session.user as typeof session.user & { role?: string }
  const expiresAt = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS

  const token = await new SignJWT({ role: user.role || "patient" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer("caresync-client")
    .setAudience("caresync-api")
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(new TextEncoder().encode(secret))

  return Response.json(
    { token, expiresAt },
    { headers: { "Cache-Control": "no-store" } }
  )
}
