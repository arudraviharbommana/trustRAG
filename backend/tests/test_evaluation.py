import unittest

from app.evaluation.evaluation_engine import evaluate
from app.schemas.evaluation import EvaluationRequest, EvidenceContext, PersistentEvidence


class EvaluationEngineTests(unittest.TestCase):
    def test_returns_explainable_heuristic_scores_and_evidence(self):
        request = EvaluationRequest(
            query="What is the attendance requirement?",
            response="The attendance requirement is 70 percent.",
            retrieved_context=[
                EvidenceContext(
                    content="The attendance requirement is 70 percent.",
                    source_id="rag-source-1",
                )
            ],
        )

        result = evaluate(request)

        self.assertEqual(result.method, "token_overlap_heuristic")
        self.assertEqual(result.claims[0].status, "lexical_match_candidate")
        self.assertEqual(result.claims[0].evidence[0].source_type, "retrieved")
        self.assertEqual(result.claims[0].evidence[0].source_id, "rag-source-1")
        for metric in (
            result.trust_assessment.context_trust,
            result.trust_assessment.claim_trust,
            result.trust_assessment.overall_trust,
        ):
            self.assertIsNotNone(metric.score)
            self.assertTrue(metric.criterion)
            self.assertTrue(metric.explanation)

    def test_no_evidence_is_unverifiable_not_a_hallucination_finding(self):
        result = evaluate(
            EvaluationRequest(
                query="What is the attendance requirement?",
                response="The requirement is 70 percent.",
            )
        )

        self.assertEqual(result.claims[0].status, "unverifiable")
        self.assertEqual(result.potential_unsupported_claims, [])
        self.assertIsNone(result.trust_assessment.claim_trust.score)
        self.assertEqual(result.trust_assessment.consistency_trust.status, "unavailable")

    def test_low_lexical_overlap_is_only_a_review_candidate(self):
        result = evaluate(
            EvaluationRequest(
                query="What is the attendance requirement?",
                response="Attendance must be at least 75 percent.",
                retrieved_context=[
                    EvidenceContext(content="Office hours are from nine to five.")
                ],
            )
        )

        self.assertEqual(result.claims[0].status, "no_lexical_match")
        self.assertEqual(len(result.potential_unsupported_claims), 1)
        self.assertIn("not a hallucination", result.claims[0].explanation)

    def test_persistent_evidence_is_kept_distinct_from_retrieved_context(self):
        result = evaluate(
            EvaluationRequest(
                query="What is the attendance requirement?",
                response="The attendance requirement is 70 percent.",
                persistent_context=[
                    PersistentEvidence(
                        source_id="kb-document-1",
                        content="The attendance requirement is 70 percent.",
                    )
                ],
            )
        )

        self.assertEqual(result.claims[0].evidence[0].source_type, "persistent")
        self.assertEqual(result.claims[0].evidence[0].source_id, "kb-document-1")


if __name__ == "__main__":
    unittest.main()
