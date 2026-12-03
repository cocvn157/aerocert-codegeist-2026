import { evaluateWorkPackage, simulateAdCompliance } from './airworthinessEngine';
import { findWorkPackageByKeyOrId } from './fixtures';
import { buildFleetImpactGraph } from './fleetGraph';
import { appendRtsReceipt, verifyRtsChain } from './rtsLedger';
import type {
  McpToolExecutionResult,
  McpToolName,
  MroControlCommand,
  RtsLedgerEntry,
  WorkPackageRecord
} from './types';

const VALID_CONTROLS: MroControlCommand[] = [
  'sign_rts_release',
  'ground_aircraft_hold',
  'quarantine_uncalibrated_tool'
];

export function dispatchMcpTool(
  tool: McpToolName,
  args: Record<string, unknown>,
  context: {
    workPackages: WorkPackageRecord[];
    rtsLedgers: Record<string, RtsLedgerEntry[]>;
    nowIso?: string;
  }
): McpToolExecutionResult {
  const { workPackages, rtsLedgers, nowIso } = context;

  if (tool === 'evaluate-mro-workpackage') {
    const key =
      typeof args.workPackageOrIssueKey === 'string'
        ? args.workPackageOrIssueKey
        : 'WP-2026-441';
    const wp = findWorkPackageByKeyOrId(workPackages, key);
    const ledger = rtsLedgers[wp.workPackageId] ?? [];
    const verification = verifyRtsChain(ledger);
    const evaluation = evaluateWorkPackage(wp, ledger, verification);
    const fleet = buildFleetImpactGraph(wp, evaluation, 2);

    return {
      ok: true,
      tool,
      summary: `${wp.workPackageId} (${wp.tailNumber} · ${wp.jiraIssueKey}) scored ${evaluation.readinessScore}/100 — ${evaluation.verdict}. Fleet impact ${evaluation.fleetImpactScore}/100, recommended action: ${evaluation.recommendedControl}.`,
      reasoningTrace: [
        `1. Resolved work-package ${wp.workPackageId} (${wp.jiraIssueKey}) on tail ${wp.tailNumber} (${wp.tailGraphNodeId}).`,
        `2. Audited ${wp.directives.length} AD/SB compliance item(s): ${evaluation.overdueAdCount} overdue.`,
        `3. Verified ${wp.calibratedTools.length} NIST tool(s) (${evaluation.expiredToolCount} expired) and ${wp.serializedParts.length} FAA 8130-3 serialized part(s) (${evaluation.supMismatchCount} SUP mismatch).`,
        `4. Computed Teamwork Graph fleet impact ${evaluation.fleetImpactScore}/100 across ${fleet.etopsCriticalCount} ETOPS route(s) and ${fleet.totalDailyPassengers} daily pax.`,
        `5. Checked RII quorum (A&P=${evaluation.hasMechanicRii}, independent IA=${evaluation.hasIndependentIaRii}) and SHA-256 RTS ledger (${verification.entryCount} entries, valid=${verification.valid}).`
      ],
      citations: {
        jiraKeys: [wp.jiraIssueKey],
        confluenceIds: [wp.confluenceAmmPageId, wp.confluenceTaskCardPageId],
        teamworkGraphNodes: [
          wp.tailGraphNodeId,
          wp.teamGraphNodeId,
          ...wp.fleetDependents.map((d) => d.graphNodeId)
        ]
      },
      data: {
        workPackage: wp,
        evaluation,
        fleet,
        verification
      }
    };
  }

  if (tool === 'simulate-ad-compliance') {
    const key =
      typeof args.workPackageOrIssueKey === 'string'
        ? args.workPackageOrIssueKey
        : 'WP-2026-441';
    const wp = findWorkPackageByKeyOrId(workPackages, key);
    const ledger = rtsLedgers[wp.workPackageId] ?? [];
    const verification = verifyRtsChain(ledger);

    const sim = simulateAdCompliance(
      wp,
      {
        adComplianceCompleted: Boolean(args.adComplianceCompleted),
        recalibrateExpiredTools: Boolean(args.recalibrateExpiredTools),
        resolveSupTraceability: Boolean(args.resolveSupTraceability),
        rerouteEtopsSpareTail: Boolean(args.rerouteEtopsSpareTail),
        addIndependentIaSignoff: Boolean(args.addIndependentIaSignoff)
      },
      ledger,
      verification
    );

    return {
      ok: true,
      tool,
      summary: `What-If compliance simulation for ${wp.workPackageId} (${wp.tailNumber}): readiness ${sim.before.readinessScore} -> ${sim.after.readinessScore}/100 (${sim.before.verdict} -> ${sim.after.verdict}), fleet impact ${sim.before.fleetImpactScore} -> ${sim.after.fleetImpactScore}.`,
      reasoningTrace: [
        `1. Snapshotted baseline Part 145 gates for ${wp.workPackageId} (${sim.before.readinessScore}/100, ${sim.before.verdict}).`,
        `2. Applied ${sim.appliedActions.length} isolated What-If override(s): ${sim.appliedActions.join('; ') || 'none'}.`,
        `3. Re-evaluated AD Lock, NIST Tooling & 8130-3 Traceability, Fleet Impact, and RII Quorum.`,
        `4. Calculated readiness delta (${sim.scoreDelta >= 0 ? `+${sim.scoreDelta}` : sim.scoreDelta}) and fleet impact delta (${sim.fleetImpactDelta >= 0 ? `+${sim.fleetImpactDelta}` : sim.fleetImpactDelta}).`,
        `5. Recommended next control: ${sim.after.recommendedControl}.`
      ],
      citations: {
        jiraKeys: [wp.jiraIssueKey],
        confluenceIds: [wp.confluenceAmmPageId, wp.confluenceTaskCardPageId],
        teamworkGraphNodes: [wp.tailGraphNodeId, wp.teamGraphNodeId]
      },
      data: {
        simulation: sim
      }
    };
  }

  if (tool === 'inspect-fleet-impact') {
    const key =
      typeof args.workPackageOrIssueKey === 'string'
        ? args.workPackageOrIssueKey
        : 'WP-2026-441';
    const maxDepth = typeof args.maxDepth === 'number' && args.maxDepth === 1 ? 1 : 2;
    const wp = findWorkPackageByKeyOrId(workPackages, key);
    const ledger = rtsLedgers[wp.workPackageId] ?? [];
    const verification = verifyRtsChain(ledger);
    const evaluation = evaluateWorkPackage(wp, ledger, verification);
    const fleet = buildFleetImpactGraph(wp, evaluation, maxDepth);

    return {
      ok: true,
      tool,
      summary: `Teamwork Graph fleet impact for ${wp.tailNumber} (${wp.workPackageId}): ${fleet.fleetImpactScore}/100 across ${fleet.etopsCriticalCount} ETOPS route(s), ${fleet.totalDailyPassengers} pax/day, and ${fleet.affectedTeams.length} specialist team(s).`,
      reasoningTrace: [
        `1. Anchored graph traversal at ${wp.tailGraphNodeId} (${wp.stationCode} · ${wp.hangarBay}) at depth ${maxDepth}.`,
        `2. Mapped ${wp.fleetDependents.length} downstream fleet route/pool nodes (${fleet.etopsCriticalCount} ETOPS critical).`,
        `3. Correlated ${wp.aogHoldHours}h AOG bay hold and spare-tail flag (${wp.spareTailAssigned}) with ${fleet.totalDailyPassengers} daily pax.`,
        `4. Aggregated specialist hangar teams: ${fleet.affectedTeams.join(', ')}.`,
        `5. Built ${fleet.nodes.length}-node, ${fleet.edges.length}-edge fleet topology.`
      ],
      citations: {
        jiraKeys: [wp.jiraIssueKey],
        confluenceIds: [wp.confluenceTaskCardPageId],
        teamworkGraphNodes: [
          wp.tailGraphNodeId,
          ...wp.fleetDependents.map((d) => d.graphNodeId),
          ...wp.fleetDependents.map((d) => d.teamGraphNodeId)
        ]
      },
      data: {
        fleet,
        evaluation
      }
    };
  }

  // dispatch-rts-signoff
  const key =
    typeof args.workPackageOrIssueKey === 'string'
      ? args.workPackageOrIssueKey
      : 'WP-2026-441';
  const wp = findWorkPackageByKeyOrId(workPackages, key);
  const rawControl =
    typeof args.controlAction === 'string' ? args.controlAction.trim() : 'ground_aircraft_hold';
  const controlAction = VALID_CONTROLS.includes(rawControl as MroControlCommand)
    ? (rawControl as MroControlCommand)
    : 'ground_aircraft_hold';

  const existingLedger = rtsLedgers[wp.workPackageId] ?? [];
  const existingVerification = verifyRtsChain(existingLedger);
  const evaluation = evaluateWorkPackage(wp, existingLedger, existingVerification);

  const actorId = typeof args.actorId === 'string' ? args.actorId : '';
  const actorName = typeof args.actorName === 'string' ? args.actorName : '';
  const actorRole = typeof args.actorRole === 'string' ? args.actorRole : 'Certified IA Inspector';
  const rationale = typeof args.rationale === 'string' ? args.rationale : '';

  const appended = appendRtsReceipt(wp, evaluation, existingLedger, {
    controlAction,
    actorId,
    actorName,
    actorRole,
    rationale,
    recordedAtUtc: nowIso
  });

  if (!appended.ok) {
    return {
      ok: false,
      tool,
      summary: appended.error ?? 'RTS control dispatch rejected.',
      error: appended.error,
      reasoningTrace: [
        `1. Evaluated ${wp.workPackageId} (${wp.tailNumber} · ${wp.jiraIssueKey}) before executing ${controlAction}.`,
        `2. Checked Part 145 RII separation of duties against author ${wp.author.graphNodeId} and hard blockers.`,
        `3. Rejected dispatch: ${appended.error}`
      ],
      citations: {
        jiraKeys: [wp.jiraIssueKey],
        confluenceIds: [wp.confluenceAmmPageId],
        teamworkGraphNodes: [wp.tailGraphNodeId, wp.author.graphNodeId]
      },
      data: {
        evaluation,
        verification: appended.verification
      }
    };
  }

  rtsLedgers[wp.workPackageId] = appended.ledger;
  const latest = appended.ledger[appended.ledger.length - 1];
  const updatedEvaluation = evaluateWorkPackage(wp, appended.ledger, appended.verification);

  return {
    ok: true,
    tool,
    summary: `Executed ${controlAction} on ${wp.workPackageId} (${wp.tailNumber}); sealed SHA-256 RTS receipt #${latest.seq} (${latest.hash.slice(0, 14)}...).`,
    reasoningTrace: [
      `1. Loaded ${wp.workPackageId} (${wp.tailNumber} · ${wp.jiraIssueKey}) and verified preconditions for ${controlAction}.`,
      `2. Confirmed certifying operator ${actorName} (${actorId}) distinct from work-package author ${wp.author.accountId}.`,
      `3. Anchored prior RTS reference ${wp.previousRtsSignoffId} for ${wp.tailNumber}.`,
      `4. Minted FIPS 180-4 SHA-256 RTS ledger entry #${latest.seq}: ${latest.hash.slice(0, 16)}...`,
      `5. Updated Part 145 gate evaluation (${updatedEvaluation.readinessScore}/100, ${updatedEvaluation.verdict}).`
    ],
    citations: {
      jiraKeys: [wp.jiraIssueKey],
      confluenceIds: [wp.confluenceAmmPageId, wp.confluenceTaskCardPageId],
      teamworkGraphNodes: [wp.tailGraphNodeId, wp.iaInspector.graphNodeId]
    },
    data: {
      receipt: latest,
      ledger: appended.ledger,
      verification: appended.verification,
      evaluation: updatedEvaluation
    }
  };
}
