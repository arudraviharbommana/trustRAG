import { unavailable } from './api'
import type { EvaluationMetric } from '../types/api'

export const evaluationService = {
  listDatasets: () => unavailable<string[]>('Evaluation datasets'),
  start: (configuration: { dataset: string; retrieval: string; embedding: string }) => {
    void configuration
    return unavailable<{ id: string; status: string }>('Evaluation runs')
  },
  listMetrics: () => unavailable<EvaluationMetric[]>('Evaluation metrics'),
}
