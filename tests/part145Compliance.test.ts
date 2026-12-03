import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFleetImpactScore,
  evaluateWorkPackage,
  simulateAdCompliance
} from '../src/shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../src/shared/fixtures';
import { dispatchMcpTool } from '../src/shared/mcpBridge';
import {
  appendRtsReceipt,
  buildSeedLedgers,
  exportAirworthinessBriefAdf,
  sha256Hex,
  verifyRtsChain
} from '../src/shared/rtsLedger';

test('AD gate boundary: remainingFlightHours == 20 triggers DUE_SOON WARN', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.directives[0].remainingFlightHours = 20;
  wp.directives[0].complianceStatus = 'COMPLIANT';
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[0].status, 'WARN');
  assert.equal(ev.verdict, 'CONDITIONAL_MEL_HOLD');
});

test('AD gate boundary: remainingFlightHours == 21 remains PASS', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.directives[0].remainingFlightHours = 21;
  wp.directives[0].remainingCycles = 15;
  wp.directives[0].complianceStatus = 'COMPLIANT';
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[0].status, 'PASS');
});

test('AD gate boundary: remainingCycles == 10 triggers DUE_SOON WARN', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.directives[0].remainingFlightHours = 120;
  wp.directives[0].remainingCycles = 10;
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[0].status, 'WARN');
});

test('Tooling gate boundary: daysRemaining == 7 triggers EXPIRING_SOON WARN', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.calibratedTools[0].daysRemaining = 7;
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[1].status, 'WARN');
  assert.equal(ev.expiredToolCount, 0);
});

test('Tooling gate boundary: daysRemaining == 8 stays PASS', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.calibratedTools[0].daysRemaining = 8;
  wp.calibratedTools[0].status = 'VALID';
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[1].status, 'PASS');
});

test('Tooling gate boundary: daysRemaining == 0 is valid today without FAIL', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.calibratedTools[0].daysRemaining = 0;
  wp.calibratedTools[0].status = 'VALID';
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.expiredToolCount, 0);
  assert.equal(ev.gates[1].status, 'WARN');
});

test('Fleet gate reaches PASS when spareTailAssigned is true and holdHours <= 3', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  wp.spareTailAssigned = true;
  wp.aogHoldHours = 2;
  const score = computeFleetImpactScore(wp);
  assert.ok(score < 40);
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.gates[2].status, 'PASS');
});

test('RII gate fails when mechanic sign-off is absent even if IA sign-off is present', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.riiSignoffs = wp.riiSignoffs.filter((s) => s.role === 'IA_INSPECTOR');
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  assert.equal(ev.hasMechanicRii, false);
  assert.equal(ev.hasIndependentIaRii, true);
  assert.equal(ev.gates[3].status, 'FAIL');
});

test('All 4 seed work-packages evaluate deterministically via evaluate-mro-workpackage MCP tool', () => {
  const wps = cloneWorkPackages();
  const ledgers = buildSeedLedgers(wps);
  for (const wp of wps) {
    const res = dispatchMcpTool(
      'evaluate-mro-workpackage',
      { workPackageOrIssueKey: wp.workPackageId },
      { workPackages: wps, rtsLedgers: ledgers }
    );
    assert.equal(res.ok, true);
    assert.deepEqual(res.citations.jiraKeys, [wp.jiraIssueKey]);
  }
});

test('All 4 seed work-packages evaluate via inspect-fleet-impact MCP tool', () => {
  const wps = cloneWorkPackages();
  const ledgers = buildSeedLedgers(wps);
  for (const wp of wps) {
    const res = dispatchMcpTool(
      'inspect-fleet-impact',
      { workPackageOrIssueKey: wp.tailNumber, maxDepth: 2 },
      { workPackages: wps, rtsLedgers: ledgers }
    );
    assert.equal(res.ok, true);
    assert.ok(res.citations.teamworkGraphNodes.includes(wp.tailGraphNodeId));
  }
});

test('Sequential multi-entry SHA-256 RTS ledger verifies end-to-end', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  let ledger = buildSeedLedgers(wps)[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  const step2 = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'quarantine_uncalibrated_tool',
    actorId: wp.iaInspector.accountId,
    actorName: wp.iaInspector.displayName,
    rationale: 'Quarantined TQ-409-CAL',
    recordedAtUtc: '2026-12-03T09:20:00Z'
  });
  assert.equal(step2.ok, true);
  ledger = step2.ledger;

  const step3 = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'ground_aircraft_hold',
    actorId: wp.leadEngineer.accountId,
    actorName: wp.leadEngineer.displayName,
    rationale: 'Re-confirmed AOG hold pending AD NDT report',
    recordedAtUtc: '2026-12-03T09:25:00Z'
  });
  assert.equal(step3.ok, true);
  assert.equal(step3.ledger.length, 3);
  assert.equal(step3.ledger[2].prevHash, step2.ledger[1].hash);
  assert.equal(step3.verification.valid, true);
  assert.equal(step3.verification.entryCount, 3);
});

test('sha256Hex produces 64-character lowercase hexadecimal digests for long payloads', () => {
  const digest = sha256Hex('AeroCert-Part145-RTS-Ledger-'.repeat(12));
  assert.match(digest, /^[0-9a-f]{64}$/);
});

test('simulateAdCompliance partial fix keeps BLOCKED_OVERDUE_AD if SUP mismatch remains', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const sim = simulateAdCompliance(
    wp,
    {
      adComplianceCompleted: true,
      recalibrateExpiredTools: true,
      addIndependentIaSignoff: true
    },
    [],
    verifyRtsChain([])
  );

  assert.equal(sim.after.supMismatchCount, 1);
  assert.equal(sim.after.verdict, 'BLOCKED_OVERDUE_AD');
});

test('exportAirworthinessBriefAdf includes bulletList of all 4 Part 145 gates', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledger = buildSeedLedgers(wps)[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));
  const adf = exportAirworthinessBriefAdf(wp, ev, {
    workPackageId: wp.workPackageId,
    tailNumber: wp.tailNumber,
    rootTailGraphId: wp.tailGraphNodeId,
    fleetImpactScore: ev.fleetImpactScore,
    etopsCriticalCount: 0,
    totalDailyPassengers: 438,
    affectedTeams: ['Powerplant Bay 2'],
    nodes: [],
    edges: []
  }, ledger);

  const bulletList = adf.content[2] as { type: string; content: unknown[] };
  assert.equal(bulletList.type, 'bulletList');
  assert.equal(bulletList.content.length, 4);
});
