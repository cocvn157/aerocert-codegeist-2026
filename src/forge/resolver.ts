import Resolver from '@forge/resolver';
import { evaluateWorkPackage, simulateAdCompliance } from '../shared/airworthinessEngine';
import { findWorkPackageByKeyOrId } from '../shared/fixtures';
import { buildFleetImpactGraph } from '../shared/fleetGraph';
import { dispatchMcpTool } from '../shared/mcpBridge';
import {
  exportAirworthinessBriefAdf,
  exportAirworthinessBriefMarkdown,
  verifyRtsChain
} from '../shared/rtsLedger';
import type { McpToolName, MroControlCommand, WhatIfComplianceInput } from '../shared/types';
import {
  buildForgeWorkspaceState,
  loadWorkPackagesAndLedgers,
  persistRtsControlReceipt
} from './forgeDataService';

const resolver = new Resolver();

resolver.define('getWorkspaceState', async (req) => {
  const payload = (req.payload ?? {}) as { workPackageOrIssueKey?: string };
  const ctx = (req.context ?? {}) as {
    extension?: {
      issue?: { key?: string };
      project?: { key?: string };
    };
  };
  const issueKey = ctx.extension?.issue?.key ?? null;
  const projectKey = ctx.extension?.project?.key ?? null;

  return buildForgeWorkspaceState({
    workPackageOrIssueKey: payload.workPackageOrIssueKey,
    issueKey,
    projectKey
  });
});

resolver.define('simulateAdCompliance', async (req) => {
  const payload = (req.payload ?? {}) as {
    workPackageOrIssueKey?: string;
    simulation?: WhatIfComplianceInput;
  };
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const wp = findWorkPackageByKeyOrId(workPackages, payload.workPackageOrIssueKey);
  const ledger = rtsLedgers[wp.workPackageId] ?? [];
  const verification = verifyRtsChain(ledger);
  return simulateAdCompliance(wp, payload.simulation ?? {}, ledger, verification);
});

resolver.define('runMcpTool', async (req) => {
  const payload = (req.payload ?? {}) as {
    tool?: McpToolName;
    args?: Record<string, unknown>;
  };
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const tool = payload.tool ?? 'evaluate-mro-workpackage';

  if (tool === 'dispatch-rts-signoff') {
    const args = payload.args ?? {};
    const persisted = await persistRtsControlReceipt({
      workPackageOrIssueKey: String(args.workPackageOrIssueKey ?? 'WP-2026-441'),
      controlAction: String(args.controlAction ?? 'ground_aircraft_hold') as MroControlCommand,
      actorId: String(args.actorId ?? ''),
      actorName: String(args.actorName ?? ''),
      actorRole: typeof args.actorRole === 'string' ? args.actorRole : undefined,
      rationale: String(args.rationale ?? ''),
      postJiraComment: Boolean(args.postJiraComment)
    });
    if (!persisted.ok) {
      return dispatchMcpTool('dispatch-rts-signoff', args, { workPackages, rtsLedgers });
    }
    rtsLedgers[persisted.workPackage.workPackageId] = persisted.ledger;
    const latest = persisted.ledger[persisted.ledger.length - 1];
    const updatedEval = evaluateWorkPackage(
      persisted.workPackage,
      persisted.ledger,
      persisted.verification
    );
    return {
      ok: true,
      tool,
      summary: `Executed ${latest.controlAction} on ${persisted.workPackage.workPackageId} (${persisted.workPackage.tailNumber}); sealed SHA-256 RTS receipt #${latest.seq}.`,
      reasoningTrace: [
        `1. Loaded work-package ${persisted.workPackage.workPackageId} (${persisted.workPackage.jiraIssueKey}).`,
        `2. Enforced Part 145 RII separation of duties against author ${persisted.workPackage.author.graphNodeId}.`,
        `3. Recorded receipt #${latest.seq} into @forge/kvs (${persisted.verification.entryCount} entries).`,
        `4. Verified FIPS 180-4 SHA-256 chain integrity: ${persisted.verification.latestHash.slice(0, 16)}...`,
        `5. Updated airworthiness readiness score: ${updatedEval.readinessScore}/100 (${updatedEval.verdict}).`
      ],
      citations: {
        jiraKeys: [persisted.workPackage.jiraIssueKey],
        confluenceIds: [
          persisted.workPackage.confluenceAmmPageId,
          persisted.workPackage.confluenceTaskCardPageId
        ],
        teamworkGraphNodes: [
          persisted.workPackage.tailGraphNodeId,
          persisted.workPackage.iaInspector.graphNodeId
        ]
      },
      data: {
        receipt: latest,
        ledger: persisted.ledger,
        verification: persisted.verification,
        evaluation: updatedEval
      }
    };
  }

  return dispatchMcpTool(tool, payload.args ?? {}, { workPackages, rtsLedgers });
});

resolver.define('dispatchRtsSignoff', async (req) => {
  const payload = (req.payload ?? {}) as {
    workPackageOrIssueKey: string;
    controlAction: MroControlCommand;
    actorId: string;
    actorName: string;
    actorRole?: string;
    rationale: string;
    postJiraComment?: boolean;
  };
  const persisted = await persistRtsControlReceipt(payload);
  return {
    ok: persisted.ok,
    error: persisted.error,
    ledger: persisted.ledger,
    verification: persisted.verification
  };
});

resolver.define('exportAirworthinessBrief', async (req) => {
  const payload = (req.payload ?? {}) as { workPackageOrIssueKey?: string };
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const wp = findWorkPackageByKeyOrId(workPackages, payload.workPackageOrIssueKey);
  const ledger = rtsLedgers[wp.workPackageId] ?? [];
  const verification = verifyRtsChain(ledger);
  const evaluation = evaluateWorkPackage(wp, ledger, verification);
  const fleet = buildFleetImpactGraph(wp, evaluation, 2);

  return {
    workPackageId: wp.workPackageId,
    markdown: exportAirworthinessBriefMarkdown(wp, evaluation, fleet, ledger),
    adf: exportAirworthinessBriefAdf(wp, evaluation, fleet, ledger)
  };
});

export const handler = resolver.getDefinitions();
