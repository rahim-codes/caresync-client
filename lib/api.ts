export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "")

export class ApiRequestError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let cachedToken: { token: string; expiresAt: number } | null = null
let pendingToken: Promise<string | null> | null = null

async function getToken(): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000)
  if (cachedToken && cachedToken.expiresAt - 60 > now) return cachedToken.token
  pendingToken ??= fetch("/api/token", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) return null
      const json = (await res.json()) as { token: string; expiresAt: number }
      cachedToken = json
      return json.token
    })
    .catch(() => null)
    .finally(() => {
      pendingToken = null
    })
  return pendingToken
}

/** Call on logout so the next user never reuses a stale token. */
export function clearApiToken() {
  cachedToken = null
}

type Query = Record<string, string | number | boolean | undefined | null>

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  query?: Query
  auth?: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
  meta?: { page: number; limit: number; total: number; totalPages: number }
}

export function buildQuery(query?: Query) {
  if (!query) return ""
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ""
}

export async function api<T>(
  path: string,
  { method = "GET", body, query, auth = true }: ApiOptions = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers["Content-Type"] = "application/json"

  if (auth) {
    const token = await getToken()
    if (!token) throw new ApiRequestError("Please sign in to continue.", 401)
    headers.Authorization = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${API_URL}/api${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    })
  } catch {
    throw new ApiRequestError("Cannot reach the CareSync server. Check your connection.", 0)
  }

  const json = (await res.json().catch(() => null)) as ApiResponse<T> | null
  if (!res.ok || !json) {
    if (res.status === 401) clearApiToken()
    throw new ApiRequestError(json?.message || `Request failed (${res.status})`, res.status)
  }
  return json
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong"
}
