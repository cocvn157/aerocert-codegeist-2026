import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateWorkPackage, simulateAdCompliance } from '../src/shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../src/shared/fixtures';
import { buildFleetImpactGraph } from '../src/shared/fleetGraph';
import { dispatchMcpTool } from '../src/shared/mcpBridge';
import {
  appendRtsReceipt,
  buildSeedLedgers,
  tamperRtsForDrill,
  verifyRtsChain
} from '../src/shared/rtsLedger';

test('findWorkPackageByKeyOrId trims whitespace and handles lowercase keys', () => {
  const wps = cloneWorkPackages();
  assert.equal(findWorkPackageByKeyOrId(wps, '  n787dx ').workPackageId, 'WP-2026-442');
  assert.equal(findWorkPackageByKeyOrId(wps, ' mro-443 ').workPackageId, 'WP-2026-443');
  assert.equal(findWorkPackageByKeyOrId(wps, null).workPackageId, 'WP-2026-441');
});

test('appendRtsReceipt rejects empty actorId, empty actorName, or blank rationale', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  const r1 = appendRtsReceipt(wp, ev, [], {
    controlAction: 'ground_aircraft_hold',
    actorId: '   ',
    actorName: 'Marcus Holloway',
    rationale: 'Hold'
  });
  assert.equal(r1.ok, false);

  const r2 = appendRtsReceipt(wp, ev, [], {
    controlAction: 'ground_aircraft_hold',
    actorId: 'usr-ia-marcus',
    actorName: '',
    rationale: 'Hold'
  });
  assert.equal(r2.ok, false);

  const r3 = appendRtsReceipt(wp, ev, [], {
    controlAction: 'ground_aircraft_hold',
    actorId: 'usr-ia-marcus',
    actorName: 'Marcus Holloway',
    rationale: '   '
  });
  assert.equal(r3.ok, false);
});

test('appendRtsReceipt refuses to append onto a tampered RTS ledger', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const tampered = tamperRtsForDrill(ledgers[wp.workPackageId]);
  const ev = evaluateWorkPackage(wp, tampered, verifyRtsChain(tampered));

  const res = appendRtsReceipt(wp, ev, tampered, {
    controlAction: 'ground_aircraft_hold',
    actorId: 'usr-ia-marcus',
    actorName: 'Marcus Holloway',
    rationale: 'Should fail on tampered chain'
  });

  assert.equal(res.ok, false);
  assert.match(res.error ?? '', /tampered/i);
});

test('tamperRtsForDrill returns empty array when ledger is empty', () => {
  assert.deepEqual(tamperRtsForDrill([]), []);
});

test('verifyRtsChain catches sequence number gaps', () => {
  const wps = cloneWorkPackages();
  const ledgers = buildSeedLedgers(wps);
  const cloned = ledgers['WP-2026-442'].map((e) => ({ ...e, seq: 9 }));
  const ver = verifyRtsChain(cloned);
  assert.equal(ver.valid, false);
  assert.equal(ver.brokenAtSeq, 9);
});

test('previousRtsSignoffId without RTS- prefix fails RII quorum gate', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.previousRtsSignoffId = 'INVALID-ANCHOR';
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  assert.equal(ev.gates[3].status, 'FAIL');
  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
});

test('dispatchMcpTool falls back to ground_aircraft_hold on unknown controlAction string', () => {
  const wps = cloneWorkPackages();
  const ledgers = buildSeedLedgers(wps);
  const res = dispatchMcpTool(
    'dispatch-rts-signoff',
    {
      workPackageOrIssueKey: 'WP-2026-443',
      controlAction: 'invalid_action_name',
      actorId: 'usr-ia-priya',
      actorName: 'Priya Nair',
      rationale: 'Fallback hold check'
    },
    { workPackages: wps, rtsLedgers: ledgers }
  );

  assert.equal(res.ok, true);
  assert.equal(ledgers['WP-2026-443'][0].controlAction, 'ground_aircraft_hold');
});

test('buildFleetImpactGraph handles single and empty fleetDependents cleanly', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  wp.fleetDependents = [];
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));
  const graph = buildFleetImpactGraph(wp, ev, 2);

  assert.equal(graph.nodes.length, 3);
  assert.equal(graph.edges.length, 2);
  assert.equal(graph.totalDailyPassengers, 0);
});

test('simulateAdCompliance with no overrides leaves scoreDelta at 0', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const sim = simulateAdCompliance(
    wp,
    {},
    ledgers[wp.workPackageId],
    verifyRtsChain(ledgers[wp.workPackageId])
  );

  assert.equal(sim.scoreDelta, 0);
  assert.equal(sim.fleetImpactDelta, 0);
  assert.equal(sim.appliedActions.length, 0);
});

test('All 4 seed work-packages have distinct Jira keys, tail numbers, and Teamwork Graph nodes', () => {
  const wps = cloneWorkPackages();
  const keys = new Set(wps.map((w) => w.jiraIssueKey));
  const tails = new Set(wps.map((w) => w.tailNumber));
  const nodes = new Set(wps.map((w) => w.tailGraphNodeId));

  assert.equal(keys.size, 4);
  assert.equal(tails.size, 4);
  assert.equal(nodes.size, 4);
});
