import { unavailable } from './api'
import type { ValidationReport } from '../types/api'

export const historyService = {
  list: () => unavailable<ValidationReport[]>('Query history'),
  remove: (id: string) => {
    void id
    return unavailable<void>('History deletion')
  },
}
