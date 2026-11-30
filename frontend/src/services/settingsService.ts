import { unavailable } from './api'

export const settingsService = {
  get: () => unavailable<Record<string, unknown>>('Settings retrieval'),
  update: (settings: Record<string, unknown>) => {
    void settings
    return unavailable<void>('Settings updates')
  },
}
