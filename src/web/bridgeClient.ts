import { evaluateWorkPackage, simulateAdCompliance } from '../shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../shared/fixtures';
import { buildFleetImpactGraph } from '../shared/fleetGraph';
import { dispatchMcpTool } from '../shared/mcpBridge';
import {
  buildSeedLedgers,
  exportAirworthinessBriefAdf,
  exportAirworthinessBriefMarkdown,
  verifyRtsChain
} from '../shared/rtsLedger';
import type {
  FleetImpactAnalysis,
  LedgerVerificationResult,
  McpToolExecutionResult,
  McpToolName,
  MroControlCommand,
  RtsLedgerEntry,
  WhatIfComplianceInput,
  WhatIfComplianceResult,
  WorkPackageEvaluation,
  WorkPackageRecord,
  WorkspaceState
} from '../shared/types';

class StandaloneAeroCertStore {
  workPackages: WorkPackageRecord[] = cloneWorkPackages();
  rtsLedgers: Record<string, RtsLedgerEntry[]> = buildSeedLedgers(this.workPackages);

  getWorkspaceState(workPackageOrIssueKey?: string): WorkspaceState {
    const active = findWorkPackageByKeyOrId(
      this.workPackages,
      workPackageOrIssueKey ?? 'WP-2026-441'
    );
    const evaluations: Record<string, WorkPackageEvaluation> = {};
    const fleetGraphs: Record<string, FleetImpactAnalysis> = {};
    const ledgerVerifications: Record<string, LedgerVerificationResult> = {};

    for (const wp of this.workPackages) {
      const ledger = this.rtsLedgers[wp.workPackageId] ?? [];
      const verification = verifyRtsChain(ledger);
      const ev = evaluateWorkPackage(wp, ledger, verification);
      evaluations[wp.workPackageId] = ev;
      fleetGraphs[wp.workPackageId] = buildFleetImpactGraph(wp, ev, 2);
      ledgerVerifications[wp.workPackageId] = verification;
    }

    return {
      mode: 'standalone-demo',
      activeWorkPackageId: active.workPackageId,
      activeIssueKey: null,
      activeProjectKey: null,
      workPackages: this.workPackages,
      evaluations,
      fleetGraphs,
      rtsLedgers: this.rtsLedgers,
      ledgerVerifications
    };
  }
}

type BridgeModule = typeof import('@forge/bridge');
let bridgeModulePromise: Promise<BridgeModule> | null = null;

function hasForgeBridge(): boolean {
  const g = globalThis as { __bridge?: { callBridge?: unknown } };
  return Boolean(g.__bridge && g.__bridge.callBridge);
}

async function getBridge(): Promise<BridgeModule> {
  if (!bridgeModulePromise) {
    bridgeModulePromise = import('@forge/bridge');
  }
  return bridgeModulePromise;
}

const standaloneStore = new StandaloneAeroCertStore();
let isForgeHost: boolean | null = null;

async function detectForgeHost(): Promise<boolean> {
  if (isForgeHost !== null) return isForgeHost;
  try {
    if (!hasForgeBridge()) {
      isForgeHost = false;
      return false;
    }
    const bridge = await getBridge();
    const ctx = await Promise.race([
      bridge.view.getContext(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 650))
    ]);
    isForgeHost = Boolean(ctx && typeof ctx === 'object');
  } catch {
    isForgeHost = false;
  }
  return isForgeHost;
}

async function invokeForge<T>(fnKey: string, payload?: Record<string, unknown>): Promise<T> {
  const bridge = await getBridge();
  const res = await bridge.invoke<T>(fnKey, payload);
  if (res && typeof res === 'object' && 'body' in res) {
    return (res as unknown as { body: T }).body;
  }
  return res as T;
}

export async function fetchWorkspaceState(
  workPackageOrIssueKey?: string
): Promise<WorkspaceState> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<WorkspaceState>('getWorkspaceState', { workPackageOrIssueKey });
    } catch {
      // Fall back cleanly if Forge resolver is unavailable
    }
  }
  return standaloneStore.getWorkspaceState(workPackageOrIssueKey);
}

export async function runAdComplianceSimulation(
  workPackageOrIssueKey: string,
  simulation: WhatIfComplianceInput
): Promise<WhatIfComplianceResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<WhatIfComplianceResult>('simulateAdCompliance', {
        workPackageOrIssueKey,
        simulation
      });
    } catch {
      // Fall back locally
    }
  }
  const wp = findWorkPackageByKeyOrId(standaloneStore.workPackages, workPackageOrIssueKey);
  const ledger = standaloneStore.rtsLedgers[wp.workPackageId] ?? [];
  return simulateAdCompliance(wp, simulation, ledger, verifyRtsChain(ledger));
}

export async function executeMcpToolCall(
  tool: McpToolName,
  args: Record<string, unknown>
): Promise<McpToolExecutionResult> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<McpToolExecutionResult>('runMcpTool', { tool, args });
    } catch {
      // Fall back locally
    }
  }
  return dispatchMcpTool(tool, args, {
    workPackages: standaloneStore.workPackages,
    rtsLedgers: standaloneStore.rtsLedgers,
    nowIso: new Date().toISOString()
  });
}

export async function submitRtsControl(payload: {
  workPackageOrIssueKey: string;
  controlAction: MroControlCommand;
  actorId: string;
  actorName: string;
  actorRole?: string;
  rationale: string;
  postJiraComment: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  ledger: RtsLedgerEntry[];
  verification: LedgerVerificationResult;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        ok: boolean;
        error?: string;
        ledger: RtsLedgerEntry[];
        verification: LedgerVerificationResult;
      }>('dispatchRtsSignoff', payload);
    } catch {
      // Fall back locally
    }
  }
  const wp = findWorkPackageByKeyOrId(standaloneStore.workPackages, payload.workPackageOrIssueKey);
  const res = dispatchMcpTool(
    'dispatch-rts-signoff',
    {
      workPackageOrIssueKey: wp.workPackageId,
      controlAction: payload.controlAction,
      actorId: payload.actorId,
      actorName: payload.actorName,
      actorRole: payload.actorRole ?? 'Certified IA Inspector',
      rationale: payload.rationale
    },
    {
      workPackages: standaloneStore.workPackages,
      rtsLedgers: standaloneStore.rtsLedgers,
      nowIso: new Date().toISOString()
    }
  );
  const ledger = standaloneStore.rtsLedgers[wp.workPackageId] ?? [];
  return {
    ok: res.ok,
    error: res.error,
    ledger,
    verification: verifyRtsChain(ledger)
  };
}

export async function generateAirworthinessBrief(workPackageOrIssueKey: string): Promise<{
  workPackageId: string;
  markdown: string;
  adf: ReturnType<typeof exportAirworthinessBriefAdf>;
}> {
  const forge = await detectForgeHost();
  if (forge) {
    try {
      return await invokeForge<{
        workPackageId: string;
        markdown: string;
        adf: ReturnType<typeof exportAirworthinessBriefAdf>;
      }>('exportAirworthinessBrief', { workPackageOrIssueKey });
    } catch {
      // Fall back locally
    }
  }
  const wp = findWorkPackageByKeyOrId(standaloneStore.workPackages, workPackageOrIssueKey);
  const ledger = standaloneStore.rtsLedgers[wp.workPackageId] ?? [];
  const verification = verifyRtsChain(ledger);
  const evaluation = evaluateWorkPackage(wp, ledger, verification);
  const fleet = buildFleetImpactGraph(wp, evaluation, 2);
  return {
    workPackageId: wp.workPackageId,
    markdown: exportAirworthinessBriefMarkdown(wp, evaluation, fleet, ledger),
    adf: exportAirworthinessBriefAdf(wp, evaluation, fleet, ledger)
  };
}
