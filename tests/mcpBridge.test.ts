import assert from 'node:assert/strict';
import test from 'node:test';
import {
  dispatchRtsSignoffAction,
  evaluateMroWorkpackageAction,
  inspectFleetImpactAction,
  simulateAdComplianceAction
} from '../src/index';
import { cloneWorkPackages } from '../src/shared/fixtures';
import { dispatchMcpTool } from '../src/shared/mcpBridge';
import { buildSeedLedgers } from '../src/shared/rtsLedger';

test('dispatchMcpTool evaluate-mro-workpackage returns 5-step trace and Teamwork Graph citations', () => {
  const workPackages = cloneWorkPackages();
  const rtsLedgers = buildSeedLedgers(workPackages);

  const res = dispatchMcpTool(
    'evaluate-mro-workpackage',
    { workPackageOrIssueKey: 'MRO-441' },
    { workPackages, rtsLedgers }
  );

  assert.equal(res.ok, true);
  assert.equal(res.tool, 'evaluate-mro-workpackage');
  assert.equal(res.reasoningTrace.length, 5);
  assert.deepEqual(res.citations.jiraKeys, ['MRO-441']);
  assert.ok(res.citations.teamworkGraphNodes.includes('tg:tail:n738aa'));
  assert.ok(res.citations.confluenceIds.includes('CONF-AMM-2751'));
});

test('dispatchMcpTool simulate-ad-compliance tests full remediation non-destructively', () => {
  const workPackages = cloneWorkPackages();
  const rtsLedgers = buildSeedLedgers(workPackages);

  const res = dispatchMcpTool(
    'simulate-ad-compliance',
    {
      workPackageOrIssueKey: 'WP-2026-441',
      adComplianceCompleted: true,
      recalibrateExpiredTools: true,
      resolveSupTraceability: true,
      rerouteEtopsSpareTail: true,
      addIndependentIaSignoff: true
    },
    { workPackages, rtsLedgers }
  );

  assert.equal(res.ok, true);
  const sim = res.data.simulation as { after: { readinessScore: number; verdict: string } };
  assert.equal(sim.after.readinessScore, 100);
  assert.equal(sim.after.verdict, 'CLEARED_FOR_RTS');
});

test('dispatchMcpTool inspect-fleet-impact respects maxDepth 1 and 2', () => {
  const workPackages = cloneWorkPackages();
  const rtsLedgers = buildSeedLedgers(workPackages);

  const d1 = dispatchMcpTool(
    'inspect-fleet-impact',
    { workPackageOrIssueKey: 'N738AA', maxDepth: 1 },
    { workPackages, rtsLedgers }
  );
  const d2 = dispatchMcpTool(
    'inspect-fleet-impact',
    { workPackageOrIssueKey: 'N738AA', maxDepth: 2 },
    { workPackages, rtsLedgers }
  );

  const f1 = d1.data.fleet as { nodes: unknown[] };
  const f2 = d2.data.fleet as { nodes: unknown[] };
  assert.ok(f2.nodes.length > f1.nodes.length);
});

test('dispatchMcpTool dispatch-rts-signoff rejects author solo sign_rts_release and accepts ground_aircraft_hold', () => {
  const workPackages = cloneWorkPackages();
  const rtsLedgers = buildSeedLedgers(workPackages);

  const rejected = dispatchMcpTool(
    'dispatch-rts-signoff',
    {
      workPackageOrIssueKey: 'WP-2026-442',
      controlAction: 'sign_rts_release',
      actorId: 'usr-mech-elena',
      actorName: 'Elena Rostova',
      rationale: 'Solo author signoff attempt'
    },
    { workPackages, rtsLedgers }
  );
  assert.equal(rejected.ok, false);

  const accepted = dispatchMcpTool(
    'dispatch-rts-signoff',
    {
      workPackageOrIssueKey: 'WP-2026-441',
      controlAction: 'ground_aircraft_hold',
      actorId: 'usr-ia-marcus',
      actorName: 'Marcus Holloway',
      actorRole: 'Certified IA Inspector · IA-884219',
      rationale: 'Verified AOG hold until AD 2026-14-08 ultrasonic check completes.',
      nowIso: '2026-12-03T09:25:00Z'
    },
    { workPackages, rtsLedgers, nowIso: '2026-12-03T09:25:00Z' }
  );
  assert.equal(accepted.ok, true);
  assert.equal(rtsLedgers['WP-2026-441'].length, 2);
});

test('Forge exported Rovo action handlers work cleanly outside live Forge runtime', async () => {
  const evalRes = await evaluateMroWorkpackageAction({
    payload: { workPackageOrIssueKey: 'WP-2026-442' }
  });
  assert.equal(evalRes.ok, true);

  const simRes = await simulateAdComplianceAction({
    payload: { workPackageOrIssueKey: 'WP-2026-441', adComplianceCompleted: true }
  });
  assert.equal(simRes.ok, true);

  const fleetRes = await inspectFleetImpactAction({
    payload: { workPackageOrIssueKey: 'MRO-441', maxDepth: 2 }
  });
  assert.equal(fleetRes.ok, true);

  const dispatchRes = await dispatchRtsSignoffAction({
    payload: {
      workPackageOrIssueKey: 'WP-2026-441',
      controlAction: 'quarantine_uncalibrated_tool',
      actorId: 'usr-ia-marcus',
      actorName: 'Marcus Holloway',
      rationale: 'Quarantined TQ-409-CAL via Rovo action.'
    }
  });
  assert.equal(dispatchRes.ok, true);
});
