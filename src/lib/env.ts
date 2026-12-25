const configuredApiBaseUrl =
  import.meta.env.VITE_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim()

export const apiBaseUrl =
  configuredApiBaseUrl ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1')
