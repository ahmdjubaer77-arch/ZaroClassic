const configuredApiBaseUrl =
  import.meta.env.VITE_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim()

function normalizeApiBaseUrl(value: string) {
  const baseUrl = value.replace(/\/+$/, '')
  return /\/api(?:\/v1)?$/i.test(baseUrl)
    ? baseUrl
    : `${baseUrl}/api/v1`
}

export const apiBaseUrl =
  (configuredApiBaseUrl ? normalizeApiBaseUrl(configuredApiBaseUrl) : '') ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1')
