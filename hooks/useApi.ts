"use client"

import { api, ApiResponse, errorMessage } from "@/lib/api"
import { useCallback, useEffect, useRef, useState } from "react"

type Query = Record<string, string | number | boolean | undefined | null>

/**
 * Fetches `path` from the CareSync API and re-fetches when `path` or `query`
 * change. Pass `null` as the path to skip fetching.
 */
export function useApi<T>(
  path: string | null,
  options: { query?: Query; auth?: boolean } = {}
) {
  const [response, setResponse] = useState<ApiResponse<T> | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState<string | null>(null)
  const queryKey = JSON.stringify(options.query || {})
  const auth = options.auth ?? true
  const requestId = useRef(0)

  const load = useCallback(async () => {
    if (!path) return
    const id = ++requestId.current
    setLoading(true)
    setError(null)
    try {
      const res = await api<T>(path, { query: JSON.parse(queryKey), auth })
      if (id === requestId.current) setResponse(res)
    } catch (err) {
      if (id === requestId.current) setError(errorMessage(err))
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [path, queryKey, auth])

  useEffect(() => {
    void load()
  }, [load])

  return {
    data: response?.data ?? null,
    meta: response?.meta,
    loading,
    error,
    refetch: load,
  }
}
