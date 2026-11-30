import { unavailable } from './api'
import type { QueryRequest, ValidationReport } from '../types/api'

export const queryService = {
  submit: (request: QueryRequest) => {
    void request
    return unavailable<ValidationReport>('Question answering')
  },
}
