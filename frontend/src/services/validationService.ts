import { unavailable } from './api'
import type { ValidationReport } from '../types/api'

export const validationService = {
  list: () => unavailable<ValidationReport[]>('Validation reports'),
  get: (id: string) => {
    void id
    return unavailable<ValidationReport>('Validation report details')
  },
}
