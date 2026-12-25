import { apiBaseUrl } from './env'

type AuthResponse = {
  success: boolean
  data?: {
    user?: {
      id: string
      name: string
      email: string
    }
    message?: string
  }
  error?: {
    message?: string
  }
}

const authApiBaseUrl = apiBaseUrl.replace(/\/api\/v1\/?$/, '/api').replace(/\/$/, '')

export async function authRequest(
  path: string,
  body: Record<string, string>,
): Promise<AuthResponse> {
  const response = await fetch(`${authApiBaseUrl}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = (await response.json()) as AuthResponse

  if (!response.ok || !result.success) {
    throw new Error(result.error?.message || 'The request could not be completed.')
  }

  return result
}

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof TypeError) {
    return 'Cannot reach the account service. Check that the backend is running and connected to MongoDB.'
  }
  return error instanceof Error ? error.message : fallback
}
