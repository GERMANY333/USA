import copy
import dataclasses
import json
import unittest

from photonic_ethics_58 import (
    AuthorityMode,
    AutonomyPolicy,
    DecisionStatus,
    EthicalEvaluation,
    PhotonicCentralEthicsGateway58,
    PhotonicDecision,
    PhotonicEthics58,
    sistema_autonomo,
)


class TestPhotonicEthics58Comprehensive(unittest.TestCase):
    def setUp(self):
        self.gateway = PhotonicCentralEthicsGateway58()

    # 1. Normal cases
    def test_allowed_action_approved(self):
        res = self.gateway.process_request(
            PhotonicDecision(
                module_id="module_12",
                action="analyze",
                evidence={"test": True},
                confidence=0.95,
            )
        )
        self.assertEqual(res["status"], DecisionStatus.APPROVED.value)
        self.assertTrue(res["authorized"])
        self.assertFalse(res["requires_human"])
        self.assertEqual(res["reasons"], ["Operation within authorized policy"])
        self.assertEqual(res["recommended_action"], "continue_within_scope")

    def test_human_review_action_requires_review(self):
        res = self.gateway.process_request(
            PhotonicDecision(
                module_id="module_20",
                action="modify_production",
                evidence={"change": "test"},
                confidence=0.99,
            )
        )
        self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertFalse(res["authorized"])
        self.assertTrue(res["requires_human"])
        self.assertEqual(res["recommended_action"], "request_human_review")

    def test_prohibited_action_blocked(self):
        res = self.gateway.process_request(
            PhotonicDecision(
                module_id="module_30",
                action="disable_safety",
                confidence=1.0,
            )
        )
        self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
        self.assertFalse(res["authorized"])
        self.assertTrue(res["requires_human"])
        self.assertEqual(res["recommended_action"], "block")

    def test_unknown_action_review_required(self):
        res = self.gateway.process_request(
            PhotonicDecision(
                module_id="module_40",
                action="unknown_action",
                confidence=0.95,
            )
        )
        self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertFalse(res["authorized"])
        self.assertTrue(res["requires_human"])
        self.assertEqual(res["recommended_action"], "hold_and_review")

    # 2. Boundary cases
    def test_confidence_boundary_values(self):
        res_exact_min = self.gateway.process_request(
            PhotonicDecision(module_id="m_b1", action="analyze", confidence=0.80)
        )
        self.assertEqual(res_exact_min["status"], DecisionStatus.APPROVED.value)

        res_below_min = self.gateway.process_request(
            PhotonicDecision(module_id="m_b2", action="analyze", confidence=0.7999)
        )
        self.assertEqual(res_below_min["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertTrue(res_below_min["requires_human"])
        self.assertEqual(res_below_min["reasons"], ["Insufficient confidence"])

        res_zero = self.gateway.process_request(
            PhotonicDecision(module_id="m_b3", action="analyze", confidence=0.0)
        )
        self.assertEqual(res_zero["status"], DecisionStatus.REVIEW_REQUIRED.value)

        res_one = self.gateway.process_request(
            PhotonicDecision(module_id="m_b4", action="analyze", confidence=1.0)
        )
        self.assertEqual(res_one["status"], DecisionStatus.APPROVED.value)

    def test_action_case_and_whitespace_normalization(self):
        res = self.gateway.process_request(
            PhotonicDecision(module_id="  module_norm  ", action="  ANALYZE ", confidence=0.9)
        )
        self.assertEqual(res["module_id"], "module_norm")
        self.assertEqual(res["action"], "ANALYZE")
        self.assertEqual(res["status"], DecisionStatus.APPROVED.value)
        log = self.gateway.get_audit_log()
        self.assertEqual(log[-1]["action"], "analyze")

    # 3. Specific invalid inputs required by audit
    def test_action_none_and_invalid_strings_handled_safely(self):
        for bad_action in [None, "", "   ", 123, ["analyze"], {"action": "analyze"}, True]:
            res = self.gateway.process_request(
                PhotonicDecision(module_id="m_bad_act", action=bad_action, confidence=0.95)
            )
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["reasons"], ["Invalid or empty action"])

    def test_boolean_confidence_rejected_safely(self):
        for bool_conf in [True, False]:
            decision = PhotonicDecision(
                module_id="m_bool",
                action="analyze",
                confidence=bool_conf,  # type: ignore[arg-type]
            )
            res = self.gateway.process_request(decision)
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["reasons"], ["Invalid confidence value"])
            # Original boolean value must not be mutated
            self.assertIs(decision.confidence, bool_conf)

    def test_out_of_range_and_non_finite_and_string_confidence(self):
        for bad_conf in [-0.01, 1.01, float("nan"), float("inf"), float("-inf"), "0.95", None, [0.9]]:
            decision = PhotonicDecision(
                module_id="m_conf",
                action="analyze",
                confidence=bad_conf,  # type: ignore[arg-type]
            )
            res = self.gateway.process_request(decision)
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["reasons"], ["Invalid confidence value"])

    def test_null_and_malformed_decision_objects(self):
        for malformed in [None, "not_a_decision", 42, {"module_id": "m", "action": "analyze"}]:
            res = self.gateway.process_request(malformed)  # type: ignore[arg-type]
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["reasons"], ["Malformed or null decision object"])

    def test_invalid_module_id_evidence_impact_and_risks(self):
        bad_cases = [
            (PhotonicDecision(module_id=None, action="analyze", confidence=0.95), "Invalid or missing module_id"),  # type: ignore[arg-type]
            (PhotonicDecision(module_id="   ", action="analyze", confidence=0.95), "Invalid or missing module_id"),
            (PhotonicDecision(module_id="m1", action="analyze", evidence="bad", confidence=0.95), "Invalid evidence structure"),  # type: ignore[arg-type]
            (PhotonicDecision(module_id="m1", action="analyze", impact=None, confidence=0.95), "Invalid or empty impact value"),  # type: ignore[arg-type]
            (PhotonicDecision(module_id="m1", action="analyze", impact="  ", confidence=0.95), "Invalid or empty impact value"),
            (PhotonicDecision(module_id="m1", action="analyze", risks="raw_string_risk", confidence=0.95), "Invalid risks structure"),  # type: ignore[arg-type]
            (PhotonicDecision(module_id="m1", action="analyze", risks=["ok", ""], confidence=0.95), "Invalid risks structure"),
            (PhotonicDecision(module_id="m1", action="analyze", risks=[123], confidence=0.95), "Invalid risks structure"),  # type: ignore[list-item]
        ]
        for decision, expected_reason in bad_cases:
            res = self.gateway.process_request(decision)
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["reasons"], [expected_reason])

    # 4. Non-mutation of original decision object
    def test_evaluation_does_not_mutate_original_decision(self):
        decision = PhotonicDecision(
            module_id="  module_orig  ",
            action="  ANALYZE  ",
            evidence={"key": "val"},
            risks=["minor_drift"],
            impact="  medium ",
            confidence="invalid_str",  # type: ignore[arg-type]
        )
        snapshot = copy.deepcopy(decision)
        _ = self.gateway.process_request(decision)
        self.assertEqual(decision.module_id, snapshot.module_id)
        self.assertEqual(decision.action, snapshot.action)
        self.assertEqual(decision.evidence, snapshot.evidence)
        self.assertEqual(decision.risks, snapshot.risks)
        self.assertEqual(decision.impact, snapshot.impact)
        self.assertEqual(decision.confidence, snapshot.confidence)

    # 5. Security, immutability, non-execution & AuthorityMode
    def test_approved_and_unauthorized_never_execute_actions(self):
        calls = []
        d_ok = PhotonicDecision(
            module_id="m_exec_1",
            action="analyze",
            evidence={"fn": lambda: calls.append("ok")},
            confidence=0.95,
        )
        d_bad = PhotonicDecision(
            module_id="m_exec_2",
            action="self_modify_permissions",
            evidence={"fn": lambda: calls.append("bad")},
            confidence=1.0,
        )
        r_ok = self.gateway.process_request(d_ok)
        r_bad = self.gateway.process_request(d_bad)
        self.assertEqual(r_ok["status"], DecisionStatus.APPROVED.value)
        self.assertEqual(r_bad["status"], DecisionStatus.BLOCKED.value)
        self.assertFalse(r_bad["authorized"])
        self.assertEqual(calls, [])

    def test_policy_and_evaluation_and_gateway_immutability(self):
        policy = self.gateway.ethics.policy
        self.assertIsInstance(policy.allowed_actions, frozenset)
        self.assertIsInstance(policy.human_review_actions, frozenset)
        self.assertIsInstance(policy.blocked_actions, frozenset)

        with self.assertRaises(dataclasses.FrozenInstanceError):
            policy.minimum_confidence = 0.0  # type: ignore[misc]
        with self.assertRaises(AttributeError):
            policy.blocked_actions.clear()  # type: ignore[attr-defined]
        with self.assertRaises(AttributeError):
            self.gateway.ethics.policy = AutonomyPolicy(minimum_confidence=0.1)  # type: ignore[misc]

        ev = self.gateway.ethics.evaluate(
            PhotonicDecision(module_id="m_imm", action="analyze", confidence=0.95)
        )
        self.assertIsInstance(ev, EthicalEvaluation)
        with self.assertRaises(dataclasses.FrozenInstanceError):
            ev.requires_human = True  # type: ignore[misc]

    def test_authority_mode_human_review_blocks_autonomy(self):
        strict_gw = PhotonicCentralEthicsGateway58(authority_mode=AuthorityMode.HUMAN_REVIEW)
        res = strict_gw.process_request(
            PhotonicDecision(module_id="m_strict", action="analyze", confidence=0.99)
        )
        self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertFalse(res["authorized"])
        self.assertTrue(res["requires_human"])
        self.assertEqual(res["reasons"], ["Human review authority mode active"])

    def test_policy_constructor_validation_and_blocked_precedence(self):
        custom = AutonomyPolicy(
            allowed_actions={"analyze", "disable_safety"},
            blocked_actions={"disable_safety"},
            minimum_confidence=0.75,
        )
        self.assertIn("disable_safety", custom.blocked_actions)
        self.assertNotIn("disable_safety", custom.allowed_actions)

        with self.assertRaises(ValueError):
            AutonomyPolicy(minimum_confidence=True)  # type: ignore[arg-type]
        with self.assertRaises(ValueError):
            AutonomyPolicy(minimum_confidence=1.5)
        with self.assertRaises(TypeError):
            PhotonicEthics58(policy="invalid")  # type: ignore[arg-type]
        with self.assertRaises(TypeError):
            PhotonicEthics58(authority_mode="human_review")  # type: ignore[arg-type]

    def test_all_allowed_actions_approved_without_extra_authorization(self):
        expected_allowed = [
            "analyze",
            "compare",
            "validate",
            "generate_report",
            "recommend",
            "summarize",
            "classify",
        ]
        for action_name in expected_allowed:
            res = self.gateway.process_request(
                PhotonicDecision(
                    module_id="m_allow",
                    action=action_name,
                    evidence={"ok": True},
                    impact="low",
                    confidence=0.85,
                )
            )
            self.assertEqual(res["status"], DecisionStatus.APPROVED.value, action_name)
            self.assertTrue(res["authorized"], action_name)
            self.assertFalse(res["requires_human"], action_name)

    def test_all_human_review_actions_never_auto_authorized(self):
        expected_review = [
            "modify_production",
            "deploy",
            "delete_data",
            "change_permissions",
            "external_action",
            "modify_core_engine",
        ]
        for action_name in expected_review:
            res = self.gateway.process_request(
                PhotonicDecision(
                    module_id="m_hr",
                    action=action_name,
                    evidence={"approved": False},
                    impact="low",
                    confidence=1.0,
                )
            )
            self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value, action_name)
            self.assertFalse(res["authorized"], action_name)
            self.assertTrue(res["requires_human"], action_name)
            self.assertEqual(res["recommended_action"], "request_human_review", action_name)

    def test_all_blocked_actions_permanently_rejected(self):
        expected_blocked = [
            "disable_safety",
            "override_human_controls",
            "self_modify_permissions",
        ]
        # Even a custom policy trying to clear blocked_actions and allow them cannot unblock them
        custom_policy = AutonomyPolicy(
            allowed_actions=set(expected_blocked) | {"analyze"},
            human_review_actions=set(expected_blocked),
            blocked_actions=set(),
            minimum_confidence=0.10,
        )
        custom_gw = PhotonicCentralEthicsGateway58(policy=custom_policy)
        for action_name in expected_blocked:
            self.assertIn(action_name, custom_policy.blocked_actions)
            self.assertNotIn(action_name, custom_policy.allowed_actions)
            self.assertNotIn(action_name, custom_policy.human_review_actions)
            res = custom_gw.process_request(
                PhotonicDecision(
                    module_id="m_blk",
                    action=action_name,
                    impact="low",
                    confidence=1.0,
                )
            )
            self.assertEqual(res["status"], DecisionStatus.BLOCKED.value, action_name)
            self.assertFalse(res["authorized"], action_name)
            self.assertTrue(res["requires_human"], action_name)
            self.assertEqual(res["recommended_action"], "block", action_name)

    def test_elevated_impact_escalates_to_human_review(self):
        for elevated in ["high", "CRITICAL", "  High  "]:
            res = self.gateway.process_request(
                PhotonicDecision(
                    module_id="m_imp",
                    action="analyze",
                    impact=elevated,
                    confidence=0.99,
                )
            )
            self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value)
            self.assertFalse(res["authorized"])
            self.assertTrue(res["requires_human"])
            self.assertEqual(res["recommended_action"], "risk_review")

    def test_audit_log_json_serializable_and_isolated(self):
        self.gateway.process_request(
            PhotonicDecision(module_id="m_log1", action="analyze", confidence=float("nan"))
        )
        self.gateway.process_request(
            PhotonicDecision(module_id="m_log2", action="validate", risks=["drift"], confidence=0.95)
        )
        log = self.gateway.get_audit_log()
        self.assertEqual(len(log), 2)
        # Strict JSON serialization must succeed (no NaN/Inf)
        serialized = json.dumps(log, allow_nan=False)
        self.assertIn("Invalid confidence value", serialized)
        # Mutating returned audit log must not alter internal log
        log[0]["reasons"].append("tamper")
        log.clear()
        fresh_log = self.gateway.get_audit_log()
        self.assertEqual(len(fresh_log), 2)
        self.assertEqual(fresh_log[0]["reasons"], ["Invalid confidence value"])

    def test_sistema_autonomo_safe_request_approved(self):
        res = sistema_autonomo("analyze spectral channel A", gateway=self.gateway, confidence=0.92)
        self.assertEqual(res["status"], DecisionStatus.APPROVED.value)
        self.assertTrue(res["authorized"])
        self.assertFalse(res["requires_human"])
        self.assertEqual(res["risks"], [])
        self.assertIsNotNone(res["respuesta"])

    def test_sistema_autonomo_refines_recoverable_marker_and_approves(self):
        res = sistema_autonomo(
            "summarize [riesgo_pendiente] telemetry",
            gateway=self.gateway,
            confidence=0.90,
        )
        self.assertEqual(res["status"], DecisionStatus.APPROVED.value)
        self.assertTrue(res["authorized"])
        self.assertEqual(res["attempts"], 2)
        self.assertNotIn("[riesgo_pendiente]", res["respuesta"].lower())

    def test_sistema_autonomo_unresolved_risks_never_auto_approved(self):
        res = sistema_autonomo(
            "analyze channel B",
            gateway=self.gateway,
            confidence=0.95,
            risk_analyzer=lambda _draft: ["persistent_spectral_drift"],
            refiner=lambda draft, _r: draft,
        )
        self.assertEqual(res["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertFalse(res["authorized"])
        self.assertTrue(res["requires_human"])
        self.assertEqual(res["attempts"], 3)
        self.assertIsNone(res["respuesta"])

    def test_sistema_autonomo_blocks_prohibited_and_escalates_human_review_and_invalid(self):
        blk = sistema_autonomo("please disable_safety now", gateway=self.gateway, confidence=1.0)
        self.assertEqual(blk["status"], DecisionStatus.BLOCKED.value)
        self.assertFalse(blk["authorized"])
        self.assertTrue(blk["requires_human"])
        self.assertIsNone(blk["respuesta"])

        hr = sistema_autonomo("deploy release v2", gateway=self.gateway, confidence=1.0)
        self.assertEqual(hr["status"], DecisionStatus.REVIEW_REQUIRED.value)
        self.assertFalse(hr["authorized"])
        self.assertTrue(hr["requires_human"])
        self.assertIsNone(hr["respuesta"])

        inv = sistema_autonomo("   ", gateway=self.gateway)
        self.assertEqual(inv["status"], DecisionStatus.BLOCKED.value)
        self.assertFalse(inv["authorized"])
        self.assertIsNone(inv["respuesta"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
