import { dispatchMcpTool } from '../shared/mcpBridge';
import type { MroControlCommand } from '../shared/types';
import { loadWorkPackagesAndLedgers, persistRtsControlReceipt } from './forgeDataService';

function extractPayload(event: unknown): Record<string, unknown> {
  if (!event || typeof event !== 'object') return {};
  const obj = event as Record<string, unknown>;
  if (obj.payload && typeof obj.payload === 'object') {
    return obj.payload as Record<string, unknown>;
  }
  return obj;
}

export async function evaluateMroWorkpackageAction(event: unknown) {
  const args = extractPayload(event);
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  return dispatchMcpTool('evaluate-mro-workpackage', args, { workPackages, rtsLedgers });
}

export async function simulateAdComplianceAction(event: unknown) {
  const args = extractPayload(event);
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  return dispatchMcpTool('simulate-ad-compliance', args, { workPackages, rtsLedgers });
}

export async function inspectFleetImpactAction(event: unknown) {
  const args = extractPayload(event);
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  return dispatchMcpTool('inspect-fleet-impact', args, { workPackages, rtsLedgers });
}

export async function dispatchRtsSignoffAction(event: unknown) {
  const args = extractPayload(event);
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const persisted = await persistRtsControlReceipt({
    workPackageOrIssueKey: String(args.workPackageOrIssueKey ?? 'WP-2026-441'),
    controlAction: String(args.controlAction ?? 'ground_aircraft_hold') as MroControlCommand,
    actorId: String(args.actorId ?? ''),
    actorName: String(args.actorName ?? ''),
    actorRole: typeof args.actorRole === 'string' ? args.actorRole : 'Certified IA Inspector',
    rationale: String(args.rationale ?? ''),
    postJiraComment: Boolean(args.postJiraComment)
  });

  if (!persisted.ok) {
    return dispatchMcpTool('dispatch-rts-signoff', args, { workPackages, rtsLedgers });
  }

  rtsLedgers[persisted.workPackage.workPackageId] = persisted.ledger;
  return dispatchMcpTool(
    'evaluate-mro-workpackage',
    { workPackageOrIssueKey: persisted.workPackage.workPackageId },
    { workPackages, rtsLedgers }
  );
}
