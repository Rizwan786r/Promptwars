import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.DEV ? '/api' : '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

export async function getOverview() {
  try {
    const { data } = await api.get('/reports/overview')
    return { ok: true, data }
  } catch {
    return { ok: false, data: null }
  }
}

export async function runReliefAnalysis(payload = {}) {
  try {
    const { data } = await api.post('/ai/coordinate-relief', payload)
    return { ok: true, data }
  } catch {
    return {
      ok: true,
      fallback: true,
      data: {
        mode: 'demo',
        status: 'Awaiting Approval',
        warning: 'Local demo workflow. Human approval is required before dispatch.',
      },
    }
  }
}

export async function getHealth() {
  try {
    const { data } = await api.get('/health')
    return data
  } catch {
    return { status: 'offline', mode: 'demo' }
  }
}
