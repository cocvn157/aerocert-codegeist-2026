import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { evaluateWorkPackage } from '../shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../shared/fixtures';
import { buildFleetImpactGraph } from '../shared/fleetGraph';
import {
  appendRtsReceipt,
  buildSeedLedgers,
  exportAirworthinessBriefAdf,
  verifyRtsChain
} from '../shared/rtsLedger';
import type {
  FleetImpactAnalysis,
  LedgerVerificationResult,
  MroControlCommand,
  RtsLedgerEntry,
  WorkPackageEvaluation,
  WorkPackageRecord,
  WorkspaceState
} from '../shared/types';

const KVS_WORKPACKAGES_KEY = 'aerocert:workpackages:v1';
const ledgerStorageKey = (wpId: string): string => `aerocert:rts_ledger:${wpId}:v1`;

export async function loadWorkPackagesAndLedgers(): Promise<{
  workPackages: WorkPackageRecord[];
  rtsLedgers: Record<string, RtsLedgerEntry[]>;
}> {
  let workPackages: WorkPackageRecord[] = cloneWorkPackages();
  try {
    const stored = await kvs.get<WorkPackageRecord[]>(KVS_WORKPACKAGES_KEY);
    if (Array.isArray(stored) && stored.length > 0) {
      workPackages = stored;
    } else {
      await kvs.set(KVS_WORKPACKAGES_KEY, workPackages);
    }
  } catch {
    // Graceful fallback outside Forge KVS runtime
  }

  const defaults = buildSeedLedgers(workPackages);
  const rtsLedgers: Record<string, RtsLedgerEntry[]> = {};

  for (const wp of workPackages) {
    try {
      const storedLedger = await kvs.get<RtsLedgerEntry[]>(ledgerStorageKey(wp.workPackageId));
      if (Array.isArray(storedLedger) && storedLedger.length > 0) {
        rtsLedgers[wp.workPackageId] = storedLedger;
      } else {
        rtsLedgers[wp.workPackageId] = defaults[wp.workPackageId] ?? [];
        await kvs.set(ledgerStorageKey(wp.workPackageId), rtsLedgers[wp.workPackageId]);
      }
    } catch {
      rtsLedgers[wp.workPackageId] = defaults[wp.workPackageId] ?? [];
    }
  }

  return { workPackages, rtsLedgers };
}

export async function enrichWorkPackageFromJiraContext(
  wp: WorkPackageRecord,
  issueKey?: string | null
): Promise<WorkPackageRecord> {
  if (!issueKey) return wp;
  try {
    const response = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      return wp;
    }
    const issueJson = (await response.json()) as {
      key?: string;
      fields?: { summary?: string; project?: { key?: string } };
    };
    const summary = issueJson.fields?.summary;
    const projectKey = issueJson.fields?.project?.key;
    return {
      ...wp,
      jiraIssueKey: issueJson.key ?? wp.jiraIssueKey,
      projectKey: projectKey ?? wp.projectKey,
      title: summary ? `${summary} — ${wp.title}` : wp.title
    };
  } catch {
    return wp;
  }
}

export async function buildForgeWorkspaceState(options: {
  workPackageOrIssueKey?: string;
  issueKey?: string | null;
  projectKey?: string | null;
}): Promise<WorkspaceState> {
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const targetKey = options.workPackageOrIssueKey ?? options.issueKey ?? 'WP-2026-441';
  const baseActive = findWorkPackageByKeyOrId(workPackages, targetKey);
  const enrichedActive = await enrichWorkPackageFromJiraContext(baseActive, options.issueKey);

  const resolvedWorkPackages = workPackages.map((wp) =>
    wp.workPackageId === enrichedActive.workPackageId ? enrichedActive : wp
  );

  const evaluations: Record<string, WorkPackageEvaluation> = {};
  const fleetGraphs: Record<string, FleetImpactAnalysis> = {};
  const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

  for (const wp of resolvedWorkPackages) {
    const ledger = rtsLedgers[wp.workPackageId] ?? [];
    const verification = verifyRtsChain(ledger);
    const ev = evaluateWorkPackage(wp, ledger, verification);
    evaluations[wp.workPackageId] = ev;
    fleetGraphs[wp.workPackageId] = buildFleetImpactGraph(wp, ev, 2);
    ledgerVerifications[wp.workPackageId] = verification;
  }

  return {
    mode: 'forge-live',
    activeWorkPackageId: enrichedActive.workPackageId,
    activeIssueKey: options.issueKey ?? null,
    activeProjectKey: options.projectKey ?? null,
    workPackages: resolvedWorkPackages,
    evaluations,
    fleetGraphs,
    rtsLedgers,
    ledgerVerifications
  };
}

export async function persistRtsControlReceipt(params: {
  workPackageOrIssueKey: string;
  controlAction: MroControlCommand;
  actorId: string;
  actorName: string;
  actorRole?: string;
  rationale: string;
  postJiraComment?: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  workPackage: WorkPackageRecord;
  ledger: RtsLedgerEntry[];
  verification: LedgerVerificationResult;
}> {
  const { workPackages, rtsLedgers } = await loadWorkPackagesAndLedgers();
  const wp = findWorkPackageByKeyOrId(workPackages, params.workPackageOrIssueKey);
  const existingLedger = rtsLedgers[wp.workPackageId] ?? [];
  const existingVerification = verifyRtsChain(existingLedger);
  const evaluation = evaluateWorkPackage(wp, existingLedger, existingVerification);

  const result = appendRtsReceipt(wp, evaluation, existingLedger, {
    controlAction: params.controlAction,
    actorId: params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    rationale: params.rationale
  });

  if (!result.ok) {
    return {
      ok: false,
      error: result.error,
      workPackage: wp,
      ledger: existingLedger,
      verification: result.verification
    };
  }

  try {
    await kvs.set(ledgerStorageKey(wp.workPackageId), result.ledger);
  } catch {
    // Non-fatal in standalone test contexts
  }

  if (params.postJiraComment) {
    try {
      const updatedEval = evaluateWorkPackage(wp, result.ledger, result.verification);
      const updatedFleet = buildFleetImpactGraph(wp, updatedEval, 2);
      const adfBody = exportAirworthinessBriefAdf(wp, updatedEval, updatedFleet, result.ledger);
      await api.asApp().requestJira(route`/rest/api/3/issue/${wp.jiraIssueKey}/comment`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ body: adfBody })
      });
    } catch {
      // Best-effort Jira comment posting when running without live Jira issue
    }
  }

  return {
    ok: true,
    workPackage: wp,
    ledger: result.ledger,
    verification: result.verification
  };
}
