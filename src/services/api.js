const API_BASE_URL = 'https://backend-scaleless.onrender.com'

const SESSION_KEY = 'scaleless.auth.session'

function getSession() {
  try {
    const stored = localStorage.getItem(SESSION_KEY)

    if (!stored) return null

    const session = JSON.parse(stored)

    if (!session.access_token || !session.refresh_token) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }

    return session
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

function saveSession(session) {
  if (!session) {
    localStorage.removeItem(SESSION_KEY)
    return
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

async function request(endpoint, options = {}, authenticated = false) {
  const headers = new Headers(options.headers)

  headers.set('Accept', 'application/json')

  if (options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (authenticated) {
    const session = getSession()

    if (!session?.access_token) {
      throw new Error('Você precisa estar autenticado para continuar.')
    }

    headers.set('Authorization', `Bearer ${session.access_token}`)
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão.')
  }

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message || 'Não foi possível concluir a solicitação.'
    )
  }

  return result
}

export const api = {
  auth: {
    async register({ fullName, email, password }) {
      const result = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password
        })
      })

      if (result.data?.session) {
        saveSession(result.data.session)
      }

      return result
    },

    async login({ email, password }) {
      const result = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password
        })
      })

      if (result.data?.session) {
        saveSession(result.data.session)
      }

      return result
    },

    async me() {
      return request('/api/auth/me', {
        method: 'GET'
      }, true)
    },

    getSession,

    clearSession() {
      saveSession(null)
    }
  }
}