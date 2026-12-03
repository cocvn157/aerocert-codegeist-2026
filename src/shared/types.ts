export type GateId =
  | 'AD_COMPLIANCE_LOCK'
  | 'TOOLING_TRACEABILITY_GATE'
  | 'FLEET_TEAMWORK_IMPACT'
  | 'RII_QUORUM_RTS_LEDGER';

export type GateStatus = 'PASS' | 'WARN' | 'FAIL';

export type AirworthinessVerdict =
  | 'CLEARED_FOR_RTS'
  | 'CONDITIONAL_MEL_HOLD'
  | 'BLOCKED_OVERDUE_AD';

export type MroControlCommand =
  | 'sign_rts_release'
  | 'ground_aircraft_hold'
  | 'quarantine_uncalibrated_tool';

export type McpToolName =
  | 'evaluate-mro-workpackage'
  | 'simulate-ad-compliance'
  | 'inspect-fleet-impact'
  | 'dispatch-rts-signoff';

export type AdComplianceStatus = 'COMPLIANT' | 'DUE_SOON' | 'OVERDUE';

export type ToolCalibrationStatus = 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';

export interface GraphPerson {
  accountId: string;
  displayName: string;
  role: string;
  certificateNumber: string;
  graphNodeId: string;
}

export interface AirworthinessDirectiveSpec {
  directiveId: string;
  authority: 'FAA_AD' | 'EASA_AD' | 'OEM_SB';
  title: string;
  ataChapter: string;
  remainingFlightHours: number;
  remainingCycles: number;
  complianceStatus: AdComplianceStatus;
  recurringIntervalHours: number;
}

export interface CalibratedToolSpec {
  toolId: string;
  instrumentName: string;
  nistCertificateId: string;
  calibratedAtUtc: string;
  expiresAtUtc: string;
  daysRemaining: number;
  status: ToolCalibrationStatus;
}

export interface SerializedPartSpec {
  partNumber: string;
  serialNumber: string;
  description: string;
  form8130TagId: string;
  form8130Verified: boolean;
  supMismatch: boolean;
  lotBatchId: string;
}

export interface FleetDependentRoute {
  routeId: string;
  routeLabel: string;
  teamName: string;
  graphNodeId: string;
  teamGraphNodeId: string;
  criticality: 'ETOPS_CRITICAL' | 'TRUNK_LINE' | 'REGIONAL_FEEDER';
  dailyPassengers: number;
  dependencyKind: 'AVIONICS_LINE' | 'POWERPLANT_BAY' | 'NDT_CELL' | 'PARTS_POOL';
}

export interface RiiSignoffEntry {
  accountId: string;
  displayName: string;
  role: 'AP_MECHANIC' | 'IA_INSPECTOR';
  certificateNumber: string;
  graphNodeId: string;
  signedAtUtc: string;
}

export interface WorkPackageRecord {
  workPackageId: string;
  jiraIssueKey: string;
  projectKey: string;
  tailNumber: string;
  tailGraphNodeId: string;
  aircraftType: string;
  msn: string;
  hangarBay: string;
  stationCode: string;
  checkType: string;
  title: string;
  evaluatedAtUtc: string;
  aogHoldHours: number;
  etopsCertified: boolean;
  spareTailAssigned: boolean;
  previousRtsSignoffId: string;
  teamGraphNodeId: string;
  author: GraphPerson;
  leadEngineer: GraphPerson;
  iaInspector: GraphPerson;
  directives: AirworthinessDirectiveSpec[];
  calibratedTools: CalibratedToolSpec[];
  serializedParts: SerializedPartSpec[];
  fleetDependents: FleetDependentRoute[];
  riiSignoffs: RiiSignoffEntry[];
  confluenceAmmPageId: string;
  confluenceTaskCardPageId: string;
}

export interface GateCheckResult {
  id: GateId;
  title: string;
  weight: number;
  score: number;
  status: GateStatus;
  summary: string;
  findings: string[];
  remediation: string;
}

export interface WorkPackageEvaluation {
  workPackageId: string;
  jiraIssueKey: string;
  tailNumber: string;
  readinessScore: number;
  fleetImpactScore: number;
  verdict: AirworthinessVerdict;
  recommendedControl: MroControlCommand;
  hardBlockers: string[];
  overdueAdCount: number;
  expiredToolCount: number;
  supMismatchCount: number;
  authorSoloSignoffBlocked: boolean;
  hasMechanicRii: boolean;
  hasIndependentIaRii: boolean;
  gates: GateCheckResult[];
}

export interface FleetGraphNode {
  id: string;
  label: string;
  kind: 'workpackage' | 'tail' | 'route' | 'team' | 'directive';
  criticality?: 'ETOPS_CRITICAL' | 'TRUNK_LINE' | 'REGIONAL_FEEDER';
  status: GateStatus;
  x: number;
  y: number;
  meta: string;
}

export interface FleetGraphEdge {
  from: string;
  to: string;
  label: string;
  status: GateStatus;
}

export interface FleetImpactAnalysis {
  workPackageId: string;
  tailNumber: string;
  rootTailGraphId: string;
  fleetImpactScore: number;
  etopsCriticalCount: number;
  totalDailyPassengers: number;
  affectedTeams: string[];
  nodes: FleetGraphNode[];
  edges: FleetGraphEdge[];
}

export interface RtsLedgerEntry {
  seq: number;
  workPackageId: string;
  jiraIssueKey: string;
  tailNumber: string;
  controlAction: MroControlCommand;
  verdict: AirworthinessVerdict;
  readinessScore: number;
  previousRtsSignoffId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  rationale: string;
  recordedAtUtc: string;
  prevHash: string;
  hash: string;
}

export interface LedgerVerificationResult {
  valid: boolean;
  entryCount: number;
  brokenAtSeq: number | null;
  reason: string;
  latestHash: string;
}

export interface WhatIfComplianceInput {
  adComplianceCompleted?: boolean;
  recalibrateExpiredTools?: boolean;
  resolveSupTraceability?: boolean;
  rerouteEtopsSpareTail?: boolean;
  addIndependentIaSignoff?: boolean;
}

export interface WhatIfComplianceResult {
  workPackageId: string;
  appliedActions: string[];
  before: WorkPackageEvaluation;
  after: WorkPackageEvaluation;
  scoreDelta: number;
  fleetImpactDelta: number;
  recommendations: string[];
}

export interface McpToolExecutionResult {
  ok: boolean;
  tool: McpToolName;
  summary: string;
  reasoningTrace: string[];
  citations: {
    jiraKeys: string[];
    confluenceIds: string[];
    teamworkGraphNodes: string[];
  };
  data: Record<string, unknown>;
  error?: string;
}

export interface WorkspaceState {
  mode: 'forge-live' | 'standalone-demo';
  activeWorkPackageId: string;
  activeIssueKey: string | null;
  activeProjectKey: string | null;
  workPackages: WorkPackageRecord[];
  evaluations: Record<string, WorkPackageEvaluation>;
  fleetGraphs: Record<string, FleetImpactAnalysis>;
  rtsLedgers: Record<string, RtsLedgerEntry[]>;
  ledgerVerifications: Record<string, LedgerVerificationResult>;
}
