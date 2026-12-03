# Atlassian Codegeist 2026 Submission — AeroCert Forge

- **App Name:** AeroCert Forge
- **Primary Track:** Track 3 — Apps for Specialized Industries (`$120,000` cash prize pool)
- **Bonus Categories Targeted (`$1,500` each):**
  - Best Rovo Agent & Skill (`rovo:agent` + `rovo:skill`)
  - Best Rovo MCP Server Integration (`rovo:mcp` + 4 Forge `action` modules)
  - Best Teamwork Graph Integration (`read:graph:issue:jira`, `read:graph:project:jira`, `read:graph:page:confluence`, `read:graph:team:atlassian`, `read:graph:user:atlassian`)
- **Submission Deadline:** December 23, 2026 (`03:00 VN`)

## Problem Statement

Aviation Part 145 MRO hangars face severe safety, compliance, and AOG (Aircraft-on-Ground) dispatch risks when maintenance work-packages live across fragmented Jira tickets, PDF task cards, and calibration spreadsheets. An aircraft can inadvertently approach Return-to-Service (RTS) with an overdue Airworthiness Directive (`AD`), an expired NIST-calibrated torque wrench, an unverified FAA Form 8130-3 rotable tag flagging a Suspected Unapproved Part (`SUP`), or a single mechanic self-signing a Required Inspection Item (`RII`) without independent IA Inspector witness.

## What AeroCert Forge Delivers

1. **Jira Issue Panel & Part 145 Control Desk (`AeroCert Airworthiness Gate` / `AeroCert Part 145 Control Desk`):**
   - Evaluates every MRO work-package across 4 hard gates (`AD_COMPLIANCE_LOCK`, `TOOLING_TRACEABILITY_GATE`, `FLEET_TEAMWORK_IMPACT`, `RII_QUORUM_RTS_LEDGER`) into a deterministic `0–100` airworthiness readiness score and actionable verdict (`CLEARED_FOR_RTS`, `CONDITIONAL_MEL_HOLD`, `BLOCKED_OVERDUE_AD`).
2. **Non-Destructive What-If Compliance Simulator:**
   - Lets Certifying Engineers and Quality Leads test completing overdue AD/SBs, swapping expired NIST tools, verifying FAA 8130-3 serial traceability, assigning an ETOPS spare tail, and adding an independent IA RII witness before signing off the aircraft logbook.
3. **Teamwork Graph Fleet & Tail-Dependency Topology:**
   - Renders an interactive `940×300` SVG dependency topology (`Work-Package / AD -> Aircraft Tail -> ETOPS Routes & Rotable Pools -> Specialist Hangar Teams`) with `Depth 1` / `Depth 2` toggle and per-node Teamwork Graph URN inspection.
4. **Rovo Agent (`AeroCert Part 145 Co-Pilot`), Rovo Skill & MCP Server:**
   - Exposes 4 Forge actions (`evaluate-mro-workpackage`, `simulate-ad-compliance`, `inspect-fleet-impact`, `dispatch-rts-signoff`) with 5-step grounded reasoning traces and Jira/Confluence/Teamwork Graph citations.
5. **Dual-Inspector RII Quorum & SHA-256 RTS Ledger (FIPS 180-4) + Jira ADF v1 Export:**
   - Enforces Part 145 separation-of-duties on `sign_rts_release`, supports immediate `ground_aircraft_hold` and `quarantine_uncalibrated_tool` controls, seals hash-chained receipts in `@forge/kvs`, includes a live Tamper Detection Drill, and exports Markdown or Jira ADF v1 packets.

## Forge Deployment Steps (Shared 90-Day Developer Site — PowerShell)

AeroCert Forge uses a synthetic placeholder app ID in `manifest.yml` (`ari:cloud:ecosystem::app/00000000-0000-4000-8000-000000000000`) and deploys cleanly alongside existing entries on your shared 90-day Atlassian developer site:

```powershell
# 1. Authenticate Forge CLI
forge login

# 2. Build Custom UI bundle, run 52 unit tests & Forge AST lint
npm.cmd run build
npm.cmd run test
npm.cmd run validate:manifest

# 3. Register a new Forge App ID into manifest.yml, deploy, and install into Jira
forge register --name "AeroCert Forge"
forge deploy -e development
forge install --site <your-90day-site>.atlassian.net --product jira --environment development
```

## Links

- **GitHub Repository:** https://github.com/cocvn157/aerocert-codegeist-2026
- **Live Standalone App (GitHub Pages):** https://cocvn157.github.io/aerocert-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/aerocert-codegeist-2026@media/aerocert-demo.mp4
