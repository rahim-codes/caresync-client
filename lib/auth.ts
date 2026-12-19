import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI as string)
// Must match DB_NAME on the Express API: both read the same "user" collection.
const db = client.db(process.env.DB_NAME || "careSync")

const SELF_SERVICE_ROLES = ["patient", "operator"]

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: process.env.BETTER_AUTH_URL
    ? [process.env.BETTER_AUTH_URL]
    : undefined,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "patient",
        input: true,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      phone: { type: "string", required: false, input: true },
      bio: { type: "string", required: false, input: true },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Sign-up may only pick Patient or Doctor/Operator. Admins are
        // promoted from the admin dashboard, never self-assigned.
        before: async (user) => {
          const requested = (user as { role?: string }).role
          const role =
            requested && SELF_SERVICE_ROLES.includes(requested)
              ? requested
              : "patient"
          return { data: { ...user, role, status: "active" } }
        },
      },
      update: {
        // Role and status changes go through the admin API only.
        before: async (data) => {
          const rest = { ...(data as Record<string, unknown>) }
          delete rest.role
          delete rest.status
          return { data: rest }
        },
      },
    },
  },
  database: mongodbAdapter(db, { client }),
})
