# AeroCert Forge

**AeroCert Forge** is an Atlassian Forge + Rovo application built for **Atlassian Codegeist 2026** (Track 3: **Apps for Specialized Industries**, targeting Best Rovo Agent & Skill, Best Rovo MCP Server Integration, and Best Teamwork Graph Integration).

It brings FAA 14 CFR Part 145 / EASA Part-145 airworthiness governance directly into Jira Issues (`AeroCert Airworthiness Gate`) and Jira Global Pages (`AeroCert Part 145 Control Desk`), auditing maintenance work-packages across four deterministic safety gates before an aircraft returns to revenue service:

1. **Airworthiness Directive (AD) & Service Bulletin Compliance Lock (`AD_COMPLIANCE_LOCK`)** — Verifies mandatory FAA/EASA ADs and OEM Service Bulletins against remaining flight hours and cycles, triggering `BLOCKED_OVERDUE_AD` if any item reaches or drops below zero margin.
2. **Calibrated Tooling & Serialized Traceability Gate (`TOOLING_TRACEABILITY_GATE`)** — Validates NIST calibration expiry dates on torque/NDT equipment and enforces FAA Form 8130-3 / EASA Form 1 serialized rotable traceability with zero Suspected Unapproved Part (SUP) mismatches.
3. **Teamwork Graph Fleet & Tail-Dependency Impact (`FLEET_TEAMWORK_IMPACT`)** — Maps grounded aircraft tails (`tg:tail:...`), ETOPS-critical flight rotations, rotable parts pools, and cross-hangar specialist teams (`Avionics Line Ops`, `Powerplant Bay 2`, `NDT Inspection Cell`, `Airworthiness QA`).
4. **Dual-Inspector RII Quorum & SHA-256 RTS Ledger (`RII_QUORUM_RTS_LEDGER`)** — Enforces FAA Required Inspection Item (RII) separation-of-duties (requiring both a certified A&P Mechanic and an independent Certified IA Inspector distinct from the work-package author) and seals `sign_rts_release`, `ground_aircraft_hold`, and `quarantine_uncalibrated_tool` decisions into a FIPS 180-4 SHA-256 hash-chained Return-to-Service ledger backed by `@forge/kvs`.

## Live Links

- **GitHub Repository:** https://github.com/cocvn157/aerocert-codegeist-2026
- **Live Interactive Control Desk (GitHub Pages):** https://cocvn157.github.io/aerocert-codegeist-2026/
- **HD Demo Video (Direct CDN):** https://cdn.jsdelivr.net/gh/cocvn157/aerocert-codegeist-2026@media/aerocert-demo.mp4

## Architecture

- `manifest.yml` — Forge Node.js 22.x manifest (`jira:issuePanel`, `jira:globalPage`, `rovo:agent`, `rovo:skill`, `rovo:mcp`, 4 Forge `action` modules, and Teamwork Graph scopes).
- `src/shared/` — Pure deterministic Part 145 Airworthiness Engine (`airworthinessEngine.ts`), Teamwork Graph fleet topology builder (`fleetGraph.ts`), FIPS 180-4 SHA-256 RTS ledger & Jira ADF v1 exporter (`rtsLedger.ts`), and Rovo MCP bridge (`mcpBridge.ts`).
- `src/forge/` — Forge Resolver (`resolver.ts`), Rovo action handlers (`rovoActions.ts`), and `@forge/kvs` + Jira REST API v3 service (`forgeDataService.ts`).
- `src/web/` — Precision aviation MRO console UI bundled into `static/dist/` via `esbuild`.
- `skills/aerocert-mro-skill/SKILL.md` — Rovo skill enforcing grounded citations and Part 145 RII separation-of-duties governance.

## Local Build & Verification

```powershell
npm.cmd install
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd run test
npm.cmd run validate:manifest
```

## Forge Deployment (Shared 90-Day Developer Site)

`manifest.yml` uses a synthetic placeholder App ID (`ari:cloud:ecosystem::app/00000000-0000-4000-8000-000000000000`) so you can register and deploy cleanly onto your shared 90-day Atlassian developer site:

```powershell
forge login
npm.cmd run build
forge register --name "AeroCert Forge"
forge deploy -e development
forge install --site <your-90day-site>.atlassian.net --product jira --environment development
```

## License

MIT License — see [LICENSE](./LICENSE).
