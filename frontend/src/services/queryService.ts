import api, { unavailable } from './api'
import type {
  EvaluationRequest,
  EvaluationResponse,
  QueryRequest,
  ValidationReport,
} from '../types/api'

export const queryService = {
  submit: (request: QueryRequest) => {
    void request
    return unavailable<ValidationReport>('Question answering')
  },
  evaluate: async (request: EvaluationRequest) => {
    const { data } = await api.post<EvaluationResponse>('/api/evaluate', request)
    return data
  },
}
