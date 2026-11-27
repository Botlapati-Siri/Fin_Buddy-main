const TOKEN_KEY = 'finbuddy_token'

// In production (Vercel) set VITE_API_URL to the deployed backend origin,
// e.g. https://finbuddy-api.up.railway.app. Locally it's empty, so requests
// stay relative ("/api/...") and the Vite dev proxy forwards them to :8001.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const resp = await fetch(API_BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  let data = null
  try { data = await resp.json() } catch { /* empty body */ }
  if (!resp.ok) {
    const detail = data?.detail
    const validationMessage = Array.isArray(detail)
      ? detail.map((issue) => {
        const field = Array.isArray(issue.loc) ? issue.loc[issue.loc.length - 1] : ''
        return [field, issue.msg].filter(Boolean).join(': ')
      }).filter(Boolean).join('; ')
      : ''
    const msg = typeof detail === 'string'
      ? detail
      : validationMessage || JSON.stringify(detail || `HTTP ${resp.status}`)
    const err = new Error(msg)
    err.status = resp.status
    throw err
  }
  return data
}
