import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFleetImpactScore,
  evaluateWorkPackage,
  simulateAdCompliance
} from '../src/shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../src/shared/fixtures';
import { buildSeedLedgers, verifyRtsChain } from '../src/shared/rtsLedger';

test('fixtures provide 4 distinct work-packages and resolve by workPackageId, jiraIssueKey, and tailNumber', () => {
  const wps = cloneWorkPackages();
  assert.equal(wps.length, 4);
  assert.equal(findWorkPackageByKeyOrId(wps, 'MRO-441').workPackageId, 'WP-2026-441');
  assert.equal(findWorkPackageByKeyOrId(wps, 'WP-2026-442').jiraIssueKey, 'MRO-442');
  assert.equal(findWorkPackageByKeyOrId(wps, 'N321UA').workPackageId, 'WP-2026-443');
  assert.equal(findWorkPackageByKeyOrId(wps, 'N777BA').jiraIssueKey, 'MRO-444');
  assert.equal(findWorkPackageByKeyOrId(wps, 'UNKNOWN').workPackageId, 'WP-2026-441');
});

test('WP-2026-441 blocks on overdue AD 2026-14-08, expired NIST tool, 8130-3 SUP mismatch, and missing IA RII', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
  assert.equal(ev.recommendedControl, 'ground_aircraft_hold');
  assert.equal(ev.overdueAdCount, 1);
  assert.equal(ev.expiredToolCount, 1);
  assert.equal(ev.supMismatchCount, 1);
  assert.equal(ev.authorSoloSignoffBlocked, true);
  assert.equal(ev.hasMechanicRii, true);
  assert.equal(ev.hasIndependentIaRii, false);
  assert.equal(ev.gates.length, 4);
  assert.equal(ev.gates[0].status, 'FAIL');
  assert.equal(ev.gates[1].status, 'FAIL');
  assert.equal(ev.gates[2].status, 'FAIL');
  assert.equal(ev.gates[3].status, 'FAIL');
});

test('WP-2026-442 passes all 4 Part 145 gates with CLEARED_FOR_RTS and sign_rts_release', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  assert.equal(ev.verdict, 'CLEARED_FOR_RTS');
  assert.equal(ev.recommendedControl, 'sign_rts_release');
  assert.equal(ev.readinessScore, 100);
  assert.equal(ev.hardBlockers.length, 0);
  assert.equal(ev.hasMechanicRii, true);
  assert.equal(ev.hasIndependentIaRii, true);
  assert.ok(ev.gates.every((g) => g.status === 'PASS'));
});

test('WP-2026-443 flags due-soon AD, expiring NIST RF analyzer, and missing IA RII witness', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-443');
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
  assert.equal(ev.gates[0].status, 'WARN');
  assert.equal(ev.gates[1].status, 'WARN');
  assert.equal(ev.gates[3].status, 'FAIL');
  assert.equal(ev.hasIndependentIaRii, false);
});

test('WP-2026-443 reaches CONDITIONAL_MEL_HOLD when IA RII signs off while due-soon warnings stay active', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-443');
  const sim = simulateAdCompliance(
    wp,
    { addIndependentIaSignoff: true },
    [],
    verifyRtsChain([])
  );

  assert.equal(sim.after.verdict, 'CONDITIONAL_MEL_HOLD');
  assert.equal(sim.after.hasIndependentIaRii, true);
  assert.ok(sim.after.readinessScore >= 75 && sim.after.readinessScore < 100);
});

test('WP-2026-444 blocks on overdue MLG AD, expired hydraulic mule, and SUP seal kit mismatch', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-444');
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
  assert.equal(ev.overdueAdCount, 1);
  assert.equal(ev.expiredToolCount, 1);
  assert.equal(ev.supMismatchCount, 1);
  assert.ok(ev.fleetImpactScore >= 70);
});

test('What-If simulation brings WP-2026-441 all the way to 100/100 CLEARED_FOR_RTS', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const sim = simulateAdCompliance(
    wp,
    {
      adComplianceCompleted: true,
      recalibrateExpiredTools: true,
      resolveSupTraceability: true,
      rerouteEtopsSpareTail: true,
      addIndependentIaSignoff: true
    },
    ledger,
    verifyRtsChain(ledger)
  );

  assert.equal(sim.before.verdict, 'BLOCKED_OVERDUE_AD');
  assert.equal(sim.after.verdict, 'CLEARED_FOR_RTS');
  assert.equal(sim.after.readinessScore, 100);
  assert.equal(sim.after.recommendedControl, 'sign_rts_release');
  assert.ok(sim.scoreDelta > 50);
  assert.ok(sim.fleetImpactDelta < 0);
  assert.equal(sim.appliedActions.length, 5);
});

test('What-If simulation never mutates the underlying workPackage record', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const originalStatus = wp.directives[0].complianceStatus;
  const originalSignoffs = wp.riiSignoffs.length;

  simulateAdCompliance(
    wp,
    {
      adComplianceCompleted: true,
      addIndependentIaSignoff: true
    },
    [],
    verifyRtsChain([])
  );

  assert.equal(wp.directives[0].complianceStatus, originalStatus);
  assert.equal(wp.riiSignoffs.length, originalSignoffs);
});

test('AD gate triggers FAIL when remainingCycles <= 0 even if complianceStatus says COMPLIANT', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.directives[0].remainingCycles = 0;
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.overdueAdCount, 1);
  assert.equal(ev.gates[0].status, 'FAIL');
  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
});

test('Tooling gate triggers FAIL when daysRemaining < 0 even if status claims VALID', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.calibratedTools[0].daysRemaining = -2;
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.expiredToolCount, 1);
  assert.equal(ev.gates[1].status, 'FAIL');
  assert.equal(ev.recommendedControl, 'quarantine_uncalibrated_tool');
});

test('Tooling gate triggers FAIL when form8130Verified is false even without supMismatch flag', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.serializedParts[0].form8130Verified = false;
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.supMismatchCount, 1);
  assert.equal(ev.gates[1].status, 'FAIL');
});

test('computeFleetImpactScore rewards spareTailAssigned and rises with AOG hold hours', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const unmitigated = computeFleetImpactScore(wp);
  wp.spareTailAssigned = true;
  const mitigated = computeFleetImpactScore(wp);

  assert.ok(mitigated < unmitigated);
  assert.ok(unmitigated >= 70);
});

test('RII gate detects work-package author masquerading as IA_INSPECTOR', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.riiSignoffs = [
    {
      accountId: wp.author.accountId,
      displayName: wp.author.displayName,
      role: 'AP_MECHANIC',
      certificateNumber: wp.author.certificateNumber,
      graphNodeId: wp.author.graphNodeId,
      signedAtUtc: '2026-12-03T08:00:00Z'
    },
    {
      accountId: wp.author.accountId,
      displayName: wp.author.displayName,
      role: 'IA_INSPECTOR',
      certificateNumber: 'IA-SELF-000',
      graphNodeId: wp.author.graphNodeId,
      signedAtUtc: '2026-12-03T08:05:00Z'
    }
  ];
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.hasIndependentIaRii, false);
  assert.equal(ev.authorSoloSignoffBlocked, true);
  assert.equal(ev.gates[3].status, 'FAIL');
});
