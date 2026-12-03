---
name: aerocert-mro-skill
description: Evaluate Part 145 aviation MRO work-packages across mandatory AD/SB limits, NIST-calibrated tooling, FAA 8130-3 traceability, Teamwork Graph fleet impact, and dual-inspector RII SHA-256 Return-to-Service receipts.
---

# AeroCert Part 145 Airworthiness Skill

Use this skill whenever a Certifying Engineer, Lead A&P Mechanic, Quality Manager, or IA Inspector asks whether an aircraft maintenance work-package is eligible for Return-to-Service (RTS), needs a non-destructive AD/tooling remediation check, wants to inspect Teamwork Graph ETOPS fleet impact, or requests executing `sign_rts_release`, `ground_aircraft_hold`, or `quarantine_uncalibrated_tool`.

## Mandatory Part 145 Airworthiness Rules

1. **Ground every decision in live tool output**:
   - Call `evaluate-mro-workpackage` first to inspect all 4 hard gates (`AD_COMPLIANCE_LOCK`, `TOOLING_TRACEABILITY_GATE`, `FLEET_TEAMWORK_IMPACT`, and `RII_QUORUM_RTS_LEDGER`).
   - Cite exact Jira MRO keys (e.g. `MRO-441`), Work-Package IDs (`WP-2026-441`), tail registrations (`N738AA`), AD numbers (`AD 2026-14-08`), NIST calibration IDs, FAA 8130-3 serial tags, and Teamwork Graph node URNs (`tg:tail:...`, `tg:team:...`, `tg:user:...`).
2. **Non-destructive What-If compliance simulation**:
   - Call `simulate-ad-compliance` to test completing overdue ADs/SBs, recalibrating expired NIST torque/NDT tools, resolving suspected-unapproved-part (SUP) 8130-3 discrepancies, assigning an ETOPS spare tail, or adding an independent IA Inspector RII co-sign without mutating Forge storage.
3. **Verify Teamwork Graph fleet & tail-dependency impact**:
   - Call `inspect-fleet-impact` to measure ETOPS route disruption, daily passenger exposure, and cross-hangar specialist teams (`Avionics`, `Powerplant`, `NDT Inspection`, `Airworthiness QA`).
4. **Enforce RII separation of duties**:
   - Never allow a work-package author (`author.accountId`) to solo-sign `sign_rts_release`. Require both a certified Mechanic and an independent Certified IA Inspector (`certificateNumber`) with zero hard blockers.
5. **Deterministic MCP control & SHA-256 RTS ledger**:
   - Call `dispatch-rts-signoff` (`sign_rts_release`, `ground_aircraft_hold`, or `quarantine_uncalibrated_tool`) only when explicitly requested to seal a cryptographic entry into the FIPS 180-4 SHA-256 Return-to-Service ledger.
