import axios from 'axios'
import type { BackendHealth } from '../types/api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export class IntegrationUnavailableError extends Error {
  constructor(capability: string) {
    super(`${capability} is not available: the backend endpoint has not been implemented yet.`)
    this.name = 'IntegrationUnavailableError'
  }
}

export async function getBackendHealth(): Promise<BackendHealth> {
  const { data } = await api.get<BackendHealth>('/api/health')
  return data
}

export function unavailable<T>(capability: string): Promise<T> {
  return Promise.reject(new IntegrationUnavailableError(capability))
}

export default api