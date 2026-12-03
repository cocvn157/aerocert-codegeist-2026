import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

import { buildFleetImpactGraph } from '../shared/fleetGraph';
import { tamperRtsForDrill, verifyRtsChain } from '../shared/rtsLedger';
import type {
  AirworthinessVerdict,
  FleetGraphNode,
  GateStatus,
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
import {
  executeMcpToolCall,
  fetchWorkspaceState,
  generateAirworthinessBrief,
  runAdComplianceSimulation,
  submitRtsControl
} from './bridgeClient';

type TabKey = 'gates' | 'fleet' | 'rovo';

interface AppState {
  workspace: WorkspaceState | null;
  activeTab: TabKey;
  selectedWorkPackageId: string;
  whatIfInput: WhatIfComplianceInput;
  whatIfResult: WhatIfComplianceResult | null;
  fleetDepth: 1 | 2;
  selectedNodeId: string | null;
  mcpTool: McpToolName;
  mcpResult: McpToolExecutionResult | null;
  controlAction: MroControlCommand;
  actorId: string;
  rationale: string;
  postJiraComment: boolean;
  controlFeedback: { ok: boolean; text: string } | null;
  tamperDrillActive: boolean;
  tamperedLedger: RtsLedgerEntry[] | null;
  exportFormat: 'markdown' | 'adf' | null;
  exportText: string;
}

const state: AppState = {
  workspace: null,
  activeTab: 'gates',
  selectedWorkPackageId: 'WP-2026-441',
  whatIfInput: {
    adComplianceCompleted: false,
    recalibrateExpiredTools: false,
    resolveSupTraceability: false,
    rerouteEtopsSpareTail: false,
    addIndependentIaSignoff: false
  },
  whatIfResult: null,
  fleetDepth: 2,
  selectedNodeId: null,
  mcpTool: 'evaluate-mro-workpackage',
  mcpResult: null,
  controlAction: 'ground_aircraft_hold',
  actorId: 'usr-ia-marcus',
  rationale:
    'Verified FAA Part 145 airworthiness gate checklist, NIST tooling calibration certificates, and 8130-3 serial traceability.',
  postJiraComment: false,
  controlFeedback: null,
  tamperDrillActive: false,
  tamperedLedger: null,
  exportFormat: null,
  exportText: ''
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

type IconName =
  | 'plane'
  | 'shield'
  | 'wrench'
  | 'network'
  | 'lock'
  | 'terminal'
  | 'check'
  | 'alert'
  | 'file'
  | 'rotate'
  | 'clipboard';

function iconSvg(name: IconName): string {
  const paths: Record<IconName, string> = {
    plane:
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    wrench:
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    network:
      '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert:
      '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
    rotate:
      '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    clipboard:
      '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>'
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

function statusBadgeClass(status: GateStatus): string {
  if (status === 'PASS') return 'badge-pass';
  if (status === 'WARN') return 'badge-warn';
  return 'badge-fail';
}

function statusFillClass(status: GateStatus): string {
  if (status === 'PASS') return 'pass';
  if (status === 'WARN') return 'warn';
  return 'fail';
}

function verdictBadgeClass(verdict: AirworthinessVerdict): string {
  if (verdict === 'CLEARED_FOR_RTS') return 'badge-pass';
  if (verdict === 'CONDITIONAL_MEL_HOLD') return 'badge-warn';
  return 'badge-fail';
}

function verdictLabel(verdict: AirworthinessVerdict): string {
  if (verdict === 'CLEARED_FOR_RTS') return 'Cleared for RTS';
  if (verdict === 'CONDITIONAL_MEL_HOLD') return 'Conditional MEL hold';
  return 'Blocked — AOG hold';
}

function getActiveBundle(): {
  wp: WorkPackageRecord;
  evaluation: WorkPackageEvaluation;
  ledger: RtsLedgerEntry[];
} {
  const ws = state.workspace!;
  const wp =
    ws.workPackages.find((w) => w.workPackageId === state.selectedWorkPackageId) ??
    ws.workPackages[0];
  const evaluation = ws.evaluations[wp.workPackageId];
  const ledger = ws.rtsLedgers[wp.workPackageId] ?? [];
  return { wp, evaluation, ledger };
}

function nodeColors(status: GateStatus): { fill: string; stroke: string; text: string } {
  if (status === 'PASS') return { fill: '#ECFDF5', stroke: '#15803D', text: '#14532D' };
  if (status === 'WARN') return { fill: '#FFFBEB', stroke: '#D97706', text: '#78350F' };
  return { fill: '#FEF2F2', stroke: '#B91C1C', text: '#7F1D1D' };
}

function renderFleetSvg(wp: WorkPackageRecord, evaluation: WorkPackageEvaluation): string {
  const graph = buildFleetImpactGraph(wp, evaluation, state.fleetDepth);
  const nodeMap = new Map<string, FleetGraphNode>();
  for (const n of graph.nodes) nodeMap.set(n.id, n);

  const edgeSvg = graph.edges
    .map((e) => {
      const from = nodeMap.get(e.from);
      const to = nodeMap.get(e.to);
      if (!from || !to) return '';
      const stroke = e.status === 'FAIL' ? '#B91C1C' : e.status === 'WARN' ? '#D97706' : '#94A3B8';
      const midX = Math.round((from.x + to.x) / 2);
      const midY = Math.round((from.y + to.y) / 2) - 6;
      return `
        <path d="M ${from.x + 74} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x - 74} ${to.y}" fill="none" stroke="${stroke}" stroke-width="1.5" />
        <text x="${midX}" y="${midY}" text-anchor="middle" font-size="10" fill="#64748B" font-family="IBM Plex Mono, monospace">${escapeHtml(e.label)}</text>
      `;
    })
    .join('');

  const nodeSvg = graph.nodes
    .map((n) => {
      const c = nodeColors(n.status);
      const selected = state.selectedNodeId === n.id;
      const w = 148;
      const h = 48;
      const x = n.x - w / 2;
      const y = n.y - h / 2;
      return `
        <g class="graph-node" data-node-id="${escapeHtml(n.id)}" style="cursor:pointer;">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c.fill}" stroke="${selected ? '#0369A1' : c.stroke}" stroke-width="${selected ? '2.5' : '1.4'}" />
          <text x="${n.x}" y="${n.y - 3}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${c.text}" font-family="IBM Plex Sans, sans-serif">${escapeHtml(n.label.length > 22 ? `${n.label.slice(0, 21)}…` : n.label)}</text>
          <text x="${n.x}" y="${n.y + 13}" text-anchor="middle" font-size="10" fill="#475569" font-family="IBM Plex Mono, monospace">${escapeHtml(n.kind.toUpperCase())}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg class="graph-svg" viewBox="0 0 940 300" role="img" aria-label="Teamwork Graph aircraft tail and ETOPS fleet dependency topology">
      ${edgeSvg}
      ${nodeSvg}
    </svg>
  `;
}

function gateIcon(gateId: string): IconName {
  if (gateId === 'AD_COMPLIANCE_LOCK') return 'shield';
  if (gateId === 'TOOLING_TRACEABILITY_GATE') return 'wrench';
  if (gateId === 'FLEET_TEAMWORK_IMPACT') return 'network';
  return 'lock';
}

function renderGatesTab(wp: WorkPackageRecord, evaluation: WorkPackageEvaluation): string {
  const gateCards = evaluation.gates
    .map((g) => {
      const pct = Math.round((g.score / g.weight) * 100);
      return `
        <article class="gate-card">
          <div class="gate-card-head">
            <div class="gate-title-wrap">
              <span class="gate-icon">${iconSvg(gateIcon(g.id))}</span>
              <h3 class="gate-title">${escapeHtml(g.title)}</h3>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="mono tabular">${g.score}/${g.weight}</span>
              <span class="badge ${statusBadgeClass(g.status)}">${g.status}</span>
            </div>
          </div>
          <div class="gate-score-bar">
            <div class="gate-score-fill ${statusFillClass(g.status)}" style="width:${pct}%"></div>
          </div>
          <ul class="findings-list">
            ${g.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <div class="remediation-box">${escapeHtml(g.remediation)}</div>
        </article>
      `;
    })
    .join('');

  const sim = state.whatIfResult;
  const simBanner = sim
    ? `
      <div class="sim-compare">
        <div>
          <div class="sim-stat-label">Before simulation</div>
          <div class="sim-stat-val tabular">${sim.before.readinessScore}/100 · ${escapeHtml(verdictLabel(sim.before.verdict))}</div>
        </div>
        <div>
          <div class="sim-stat-label">After simulation</div>
          <div class="sim-stat-val tabular">${sim.after.readinessScore}/100 · ${escapeHtml(verdictLabel(sim.after.verdict))}</div>
        </div>
        <div>
          <div class="sim-stat-label">Readiness / Fleet delta</div>
          <div class="sim-stat-val tabular">${sim.scoreDelta >= 0 ? `+${sim.scoreDelta}` : sim.scoreDelta} pts / ${sim.fleetImpactDelta >= 0 ? `+${sim.fleetImpactDelta}` : sim.fleetImpactDelta}</div>
        </div>
      </div>
      <ul class="findings-list" style="margin-bottom:12px;">
        ${sim.recommendations.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
      </ul>
    `
    : '<p class="panel-sub" style="margin-bottom:12px;">Select one or more Part 145 remediations below to preview readiness recovery without mutating Forge storage.</p>';

  const directiveRows = wp.directives
    .map(
      (d) => `
      <tr>
        <td class="mono">${escapeHtml(d.directiveId)}</td>
        <td>${escapeHtml(d.ataChapter)} · ${escapeHtml(d.title)}</td>
        <td class="mono tabular">${d.remainingFlightHours} FH / ${d.remainingCycles} CYC</td>
        <td><span class="badge ${d.complianceStatus === 'COMPLIANT' ? 'badge-pass' : d.complianceStatus === 'DUE_SOON' ? 'badge-warn' : 'badge-fail'}">${d.complianceStatus}</span></td>
      </tr>
    `
    )
    .join('');

  const toolingRows = wp.calibratedTools
    .map(
      (t) => `
      <tr>
        <td class="mono">${escapeHtml(t.toolId)}</td>
        <td>${escapeHtml(t.instrumentName)}</td>
        <td class="mono">${escapeHtml(t.nistCertificateId)}</td>
        <td class="mono tabular">${t.daysRemaining}d</td>
        <td><span class="badge ${t.status === 'VALID' ? 'badge-pass' : t.status === 'EXPIRING_SOON' ? 'badge-warn' : 'badge-fail'}">${t.status}</span></td>
      </tr>
    `
    )
    .join('');

  const partRows = wp.serializedParts
    .map(
      (p) => `
      <tr>
        <td class="mono">${escapeHtml(p.partNumber)}</td>
        <td class="mono">${escapeHtml(p.serialNumber)}</td>
        <td>${escapeHtml(p.description)}</td>
        <td class="mono">${escapeHtml(p.form8130TagId)}</td>
        <td><span class="badge ${p.form8130Verified && !p.supMismatch ? 'badge-pass' : 'badge-fail'}">${p.form8130Verified && !p.supMismatch ? '8130-3 OK' : 'SUP HOLD'}</span></td>
      </tr>
    `
    )
    .join('');

  return `
    <section class="workspace-section">
      <div class="grid-2">${gateCards}</div>

      <div class="grid-asymmetric">
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${iconSvg('clipboard')} Airworthiness Directives &amp; NIST Tooling</h3>
              <p class="panel-sub">${escapeHtml(wp.aircraftType)} (${escapeHtml(wp.msn)}) · ${escapeHtml(wp.hangarBay)} · ${escapeHtml(wp.stationCode)}</p>
            </div>
            <span class="mono badge badge-neutral">${escapeHtml(wp.checkType)}</span>
          </div>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead>
                <tr><th>AD / SB</th><th>Task Description</th><th>Margin</th><th>Status</th></tr>
              </thead>
              <tbody>${directiveRows}</tbody>
            </table>
          </div>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead>
                <tr><th>Tool ID</th><th>Calibrated Instrument</th><th>NIST Cert</th><th>Margin</th><th>Status</th></tr>
              </thead>
              <tbody>${toolingRows}</tbody>
            </table>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Part Number</th><th>Serial</th><th>Rotable Component</th><th>8130-3 / Form 1</th><th>Traceability</th></tr>
              </thead>
              <tbody>${partRows}</tbody>
            </table>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${iconSvg('wrench')} Non-Destructive What-If Compliance</h3>
              <p class="panel-sub">Test Part 145 remediations before releasing ${escapeHtml(wp.tailNumber)}</p>
            </div>
          </div>
          ${simBanner}
          <div class="check-grid">
            <label class="check-item">
              <input type="checkbox" id="sim-ad" ${state.whatIfInput.adComplianceCompleted ? 'checked' : ''} />
              <span>Mark overdue AD/SB task cards accomplished</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-tools" ${state.whatIfInput.recalibrateExpiredTools ? 'checked' : ''} />
              <span>Swap / recalibrate expired NIST torque &amp; NDT tools</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-parts" ${state.whatIfInput.resolveSupTraceability ? 'checked' : ''} />
              <span>Attach verified FAA 8130-3 tag &amp; clear SUP flag</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-spare" ${state.whatIfInput.rerouteEtopsSpareTail ? 'checked' : ''} />
              <span>Assign ETOPS spare tail &amp; compress AOG hold</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-ia" ${state.whatIfInput.addIndependentIaSignoff ? 'checked' : ''} />
              <span>Add independent Certified IA Inspector RII witness</span>
            </label>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btn-run-whatif">Simulate compliance</button>
            <button type="button" class="btn" id="btn-reset-whatif">Reset</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFleetTab(wp: WorkPackageRecord, evaluation: WorkPackageEvaluation): string {
  const graph = buildFleetImpactGraph(wp, evaluation, state.fleetDepth);
  const selectedNode =
    graph.nodes.find((n) => n.id === state.selectedNodeId) ?? graph.nodes[2] ?? graph.nodes[0];

  const routeRows = wp.fleetDependents
    .map(
      (d) => `
      <tr>
        <td class="mono">${escapeHtml(d.routeLabel)}</td>
        <td><span class="badge ${d.criticality === 'ETOPS_CRITICAL' ? 'badge-fail' : d.criticality === 'TRUNK_LINE' ? 'badge-warn' : 'badge-pass'}">${d.criticality}</span></td>
        <td class="mono tabular">${d.dailyPassengers} pax/day</td>
        <td>${escapeHtml(d.teamName)}</td>
        <td class="mono">${escapeHtml(d.teamGraphNodeId)}</td>
      </tr>
    `
    )
    .join('');

  return `
    <section class="workspace-section">
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${iconSvg('network')} Teamwork Graph Fleet &amp; Tail-Dependency Topology</h3>
            <p class="panel-sub">Root node <span class="mono">${escapeHtml(wp.tailGraphNodeId)}</span> · ${graph.etopsCriticalCount} ETOPS critical · ${graph.totalDailyPassengers} daily pax exposed</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn ${state.fleetDepth === 1 ? 'btn-primary' : ''}" id="btn-depth-1">Depth 1</button>
            <button type="button" class="btn ${state.fleetDepth === 2 ? 'btn-primary' : ''}" id="btn-depth-2">Depth 2</button>
          </div>
        </div>
        <div class="graph-stage">${renderFleetSvg(wp, evaluation)}</div>
        <div class="node-detail-bar">
          <div>
            <strong>${escapeHtml(selectedNode.label)}</strong>
            <span class="mono" style="margin-left:8px;color:var(--ink-secondary);">${escapeHtml(selectedNode.id)}</span>
          </div>
          <div class="mono" style="color:var(--ink-secondary);">${escapeHtml(selectedNode.meta)}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${iconSvg('plane')} Downstream Fleet Rotations &amp; Hangar Specialist Teams</h3>
            <p class="panel-sub">Cross-hangar coordination across ${escapeHtml(graph.affectedTeams.join(', '))}</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Route / Rotable Pool</th><th>Criticality</th><th>Exposure</th><th>Specialist Team</th><th>Teamwork Graph URN</th></tr>
            </thead>
            <tbody>${routeRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderRovoTab(
  wp: WorkPackageRecord,
  evaluation: WorkPackageEvaluation,
  ledger: RtsLedgerEntry[]
): string {
  const activeLedger = state.tamperDrillActive && state.tamperedLedger ? state.tamperedLedger : ledger;
  const verification = verifyRtsChain(activeLedger);

  const actorOptions = [
    {
      id: wp.iaInspector.accountId,
      label: `${wp.iaInspector.displayName} (${wp.iaInspector.certificateNumber} · Independent IA)`
    },
    {
      id: wp.leadEngineer.accountId,
      label: `${wp.leadEngineer.displayName} (${wp.leadEngineer.certificateNumber} · Certifying Engineer)`
    },
    {
      id: wp.author.accountId,
      label: `${wp.author.displayName} (${wp.author.certificateNumber} · Work-Package Author)`
    }
  ];

  const ledgerRows = activeLedger
    .map(
      (e) => `
      <tr>
        <td class="mono tabular">#${e.seq}</td>
        <td class="mono">${escapeHtml(e.controlAction)}</td>
        <td>${escapeHtml(e.actorName)}<div class="mono" style="color:var(--ink-muted);">${escapeHtml(e.actorRole)}</div></td>
        <td>${escapeHtml(e.rationale)}</td>
        <td class="mono">${escapeHtml(e.hash.slice(0, 16))}…</td>
      </tr>
    `
    )
    .join('');

  const mcpOutput = state.mcpResult
    ? `
      <div class="feedback-banner ${state.mcpResult.ok ? 'ok' : 'err'}" style="margin-bottom:12px;">
        ${escapeHtml(state.mcpResult.summary)}
      </div>
      <ul class="trace-list" style="margin-bottom:12px;">
        ${state.mcpResult.reasoningTrace.map((line) => `<li class="trace-item mono">${escapeHtml(line)}</li>`).join('')}
      </ul>
      <div class="mono" style="font-size:11px;color:var(--ink-secondary);">
        Citations: Jira [${escapeHtml(state.mcpResult.citations.jiraKeys.join(', '))}] · Confluence [${escapeHtml(state.mcpResult.citations.confluenceIds.join(', '))}] · Graph [${escapeHtml(state.mcpResult.citations.teamworkGraphNodes.slice(0, 3).join(', '))}]
      </div>
    `
    : '<p class="panel-sub">Invoke any of the 4 Forge Rovo MCP tools to inspect grounded reasoning traces and Teamwork Graph citations.</p>';

  return `
    <section class="workspace-section">
      <div class="grid-2">
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${iconSvg('terminal')} Rovo Agent &amp; MCP Tool Console</h3>
              <p class="panel-sub">Agent: <span class="mono">aerocert-airworthiness-copilot</span> · Skill: <span class="mono">aerocert-mro-skill</span></p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <select class="select-input" id="mcp-tool-select" aria-label="Select Rovo MCP tool">
              <option value="evaluate-mro-workpackage" ${state.mcpTool === 'evaluate-mro-workpackage' ? 'selected' : ''}>evaluate-mro-workpackage</option>
              <option value="simulate-ad-compliance" ${state.mcpTool === 'simulate-ad-compliance' ? 'selected' : ''}>simulate-ad-compliance</option>
              <option value="inspect-fleet-impact" ${state.mcpTool === 'inspect-fleet-impact' ? 'selected' : ''}>inspect-fleet-impact</option>
              <option value="dispatch-rts-signoff" ${state.mcpTool === 'dispatch-rts-signoff' ? 'selected' : ''}>dispatch-rts-signoff</option>
            </select>
            <button type="button" class="btn btn-primary" id="btn-run-mcp">Run MCP tool</button>
          </div>
          ${mcpOutput}
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${iconSvg('lock')} RII Dual-Inspector RTS Dispatch</h3>
              <p class="panel-sub">Part 145 separation-of-duties blocks work-package author from solo RTS release</p>
            </div>
            <span class="badge ${verdictBadgeClass(evaluation.verdict)}">${escapeHtml(verdictLabel(evaluation.verdict))}</span>
          </div>
          ${
            state.controlFeedback
              ? `<div class="feedback-banner ${state.controlFeedback.ok ? 'ok' : 'err'}" style="margin-bottom:12px;">${escapeHtml(state.controlFeedback.text)}</div>`
              : ''
          }
          <div class="form-stack">
            <div class="form-row">
              <label class="field-label" for="ctrl-action">Airworthiness control command</label>
              <select class="select-input" id="ctrl-action">
                <option value="ground_aircraft_hold" ${state.controlAction === 'ground_aircraft_hold' ? 'selected' : ''}>ground_aircraft_hold</option>
                <option value="quarantine_uncalibrated_tool" ${state.controlAction === 'quarantine_uncalibrated_tool' ? 'selected' : ''}>quarantine_uncalibrated_tool</option>
                <option value="sign_rts_release" ${state.controlAction === 'sign_rts_release' ? 'selected' : ''}>sign_rts_release</option>
              </select>
            </div>
            <div class="form-row">
              <label class="field-label" for="ctrl-actor">Certifying inspector / engineer</label>
              <select class="select-input" id="ctrl-actor">
                ${actorOptions
                  .map(
                    (a) =>
                      `<option value="${escapeHtml(a.id)}" ${state.actorId === a.id ? 'selected' : ''}>${escapeHtml(a.label)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-row">
              <label class="field-label" for="ctrl-rationale">Inspection rationale</label>
              <textarea class="textarea-input" id="ctrl-rationale">${escapeHtml(state.rationale)}</textarea>
            </div>
            <label class="check-item">
              <input type="checkbox" id="ctrl-jira-comment" ${state.postJiraComment ? 'checked' : ''} />
              <span>Post Jira ADF v1 airworthiness summary comment on ${escapeHtml(wp.jiraIssueKey)}</span>
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="btn-dispatch-rts">Execute &amp; seal SHA-256</button>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${iconSvg('file')} FIPS 180-4 SHA-256 Return-to-Service Ledger</h3>
            <p class="panel-sub">${escapeHtml(verification.reason)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge ${verification.valid ? 'badge-pass' : 'badge-fail'}">${verification.valid ? 'CHAIN VERIFIED' : 'TAMPER DETECTED'}</span>
            <button type="button" class="btn ${state.tamperDrillActive ? 'btn-primary' : 'btn-danger'}" id="btn-tamper-drill">
              ${iconSvg('rotate')} ${state.tamperDrillActive ? 'Restore valid chain' : 'Run tamper drill'}
            </button>
            <button type="button" class="btn" id="btn-export-md">Export Markdown</button>
            <button type="button" class="btn" id="btn-export-adf">Export Jira ADF v1</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Seq</th><th>Control</th><th>Certifying Signer</th><th>Rationale</th><th>SHA-256 Digest</th></tr>
            </thead>
            <tbody>
              ${ledgerRows || '<tr><td colspan="5" style="color:var(--ink-muted);">No RTS ledger entries recorded yet for this work-package.</td></tr>'}
            </tbody>
          </table>
        </div>
        ${
          state.exportFormat
            ? `<div style="margin-top:16px;"><div class="field-label" style="margin-bottom:6px;">${state.exportFormat === 'adf' ? 'Jira ADF v1 JSON payload' : 'Markdown Airworthiness Brief'}</div><pre class="code-block">${escapeHtml(state.exportText)}</pre></div>`
            : ''
        }
      </div>
    </section>
  `;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root || !state.workspace) return;

  const { wp, evaluation, ledger } = getActiveBundle();
  const verification = verifyRtsChain(ledger);
  const segs = evaluation.gates
    .map((g) => `<span class="gate-seg ${statusFillClass(g.status)}" title="${escapeHtml(g.title)}: ${g.status}"></span>`)
    .join('');

  const tabContent =
    state.activeTab === 'gates'
      ? renderGatesTab(wp, evaluation)
      : state.activeTab === 'fleet'
        ? renderFleetTab(wp, evaluation)
        : renderRovoTab(wp, evaluation, ledger);

  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-group">
          <div class="brand-mark">${iconSvg('plane')}</div>
          <div>
            <div class="brand-title-row">
              <h1 class="brand-title">AeroCert Forge</h1>
              <span class="mode-pill">${state.workspace.mode === 'forge-live' ? 'Forge Live' : 'Standalone Preview'}</span>
            </div>
            <p class="brand-sub">Part 145 Airworthiness Gate · AD/SB Lock, NIST Tooling, 8130-3 &amp; RII RTS Ledger</p>
          </div>
        </div>

        <div class="topbar-controls">
          <div class="wp-select-wrap">
            <label class="field-label" for="wp-selector">Active MRO work-package</label>
            <select class="select-input" id="wp-selector">
              ${state.workspace.workPackages
                .map((item) => {
                  const ev = state.workspace!.evaluations[item.workPackageId];
                  return `<option value="${escapeHtml(item.workPackageId)}" ${item.workPackageId === wp.workPackageId ? 'selected' : ''}>${escapeHtml(item.workPackageId)} · ${escapeHtml(item.tailNumber)} (${escapeHtml(item.jiraIssueKey)}) — ${ev.readinessScore}/100</option>`;
                })
                .join('')}
            </select>
          </div>
          <div>
            <div class="field-label">Gate strip</div>
            <div class="gate-strip" aria-label="4-gate status strip">${segs}</div>
          </div>
        </div>
      </header>

      <section class="summary-strip" aria-label="Airworthiness summary metrics">
        <div class="metric-card">
          <p class="metric-label">Airworthiness readiness</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${evaluation.readinessScore}/100</span>
            <span class="badge ${verdictBadgeClass(evaluation.verdict)}">${escapeHtml(verdictLabel(evaluation.verdict))}</span>
          </div>
          <p class="metric-note mono">${escapeHtml(wp.tailNumber)} · ${escapeHtml(wp.jiraIssueKey)} · ${escapeHtml(wp.stationCode)}</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">AD / Tooling &amp; 8130-3 status</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${evaluation.overdueAdCount + evaluation.expiredToolCount + evaluation.supMismatchCount}</span>
            <span class="badge ${evaluation.overdueAdCount + evaluation.expiredToolCount + evaluation.supMismatchCount === 0 ? 'badge-pass' : 'badge-fail'}">${evaluation.overdueAdCount} AD · ${evaluation.expiredToolCount} Tool · ${evaluation.supMismatchCount} SUP</span>
          </div>
          <p class="metric-note">Hard compliance blockers on work-package</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">Teamwork Graph fleet impact</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${evaluation.fleetImpactScore}/100</span>
            <span class="badge ${evaluation.fleetImpactScore >= 70 ? 'badge-fail' : evaluation.fleetImpactScore >= 40 ? 'badge-warn' : 'badge-pass'}">${wp.spareTailAssigned ? 'Spare tail active' : `${wp.aogHoldHours}h AOG`}</span>
          </div>
          <p class="metric-note">${wp.fleetDependents.reduce((s, d) => s + d.dailyPassengers, 0)} daily passengers across ${wp.fleetDependents.length} nodes</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">RII quorum &amp; RTS ledger</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${evaluation.hasMechanicRii && evaluation.hasIndependentIaRii ? '2/2' : evaluation.hasMechanicRii ? '1/2' : '0/2'}</span>
            <span class="badge ${verification.valid ? 'badge-pass' : 'badge-fail'}">${ledger.length} SHA-256 entry</span>
          </div>
          <p class="metric-note">Recommended: <span class="mono">${escapeHtml(evaluation.recommendedControl)}</span></p>
        </div>
      </section>

      <nav class="tabs-bar" aria-label="AeroCert console views">
        <button type="button" class="tab-btn ${state.activeTab === 'gates' ? 'active' : ''}" data-tab="gates">
          ${iconSvg('shield')} Part 145 Gates &amp; What-If
        </button>
        <button type="button" class="tab-btn ${state.activeTab === 'fleet' ? 'active' : ''}" data-tab="fleet">
          ${iconSvg('network')} Fleet Impact (Teamwork Graph)
        </button>
        <button type="button" class="tab-btn ${state.activeTab === 'rovo' ? 'active' : ''}" data-tab="rovo">
          ${iconSvg('terminal')} Rovo MCP &amp; RTS Ledger
        </button>
      </nav>

      ${tabContent}
    </div>
  `;

  bindEvents(wp);
}

function bindEvents(wp: WorkPackageRecord): void {
  const wpSel = document.getElementById('wp-selector') as HTMLSelectElement | null;
  wpSel?.addEventListener('change', () => {
    state.selectedWorkPackageId = wpSel.value;
    state.whatIfResult = null;
    state.mcpResult = null;
    state.controlFeedback = null;
    state.tamperDrillActive = false;
    state.tamperedLedger = null;
    state.selectedNodeId = null;
    state.exportFormat = null;
    state.actorId =
      state.workspace?.workPackages.find((w) => w.workPackageId === wpSel.value)?.iaInspector
        .accountId ?? state.actorId;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = (btn.dataset.tab as TabKey) ?? 'gates';
      render();
    });
  });

  const syncWhatIfChecks = () => {
    state.whatIfInput = {
      adComplianceCompleted: Boolean(
        (document.getElementById('sim-ad') as HTMLInputElement | null)?.checked
      ),
      recalibrateExpiredTools: Boolean(
        (document.getElementById('sim-tools') as HTMLInputElement | null)?.checked
      ),
      resolveSupTraceability: Boolean(
        (document.getElementById('sim-parts') as HTMLInputElement | null)?.checked
      ),
      rerouteEtopsSpareTail: Boolean(
        (document.getElementById('sim-spare') as HTMLInputElement | null)?.checked
      ),
      addIndependentIaSignoff: Boolean(
        (document.getElementById('sim-ia') as HTMLInputElement | null)?.checked
      )
    };
  };

  ['sim-ad', 'sim-tools', 'sim-parts', 'sim-spare', 'sim-ia'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', syncWhatIfChecks);
  });

  document.getElementById('btn-run-whatif')?.addEventListener('click', async () => {
    syncWhatIfChecks();
    state.whatIfResult = await runAdComplianceSimulation(wp.workPackageId, state.whatIfInput);
    render();
  });

  document.getElementById('btn-reset-whatif')?.addEventListener('click', () => {
    state.whatIfInput = {
      adComplianceCompleted: false,
      recalibrateExpiredTools: false,
      resolveSupTraceability: false,
      rerouteEtopsSpareTail: false,
      addIndependentIaSignoff: false
    };
    state.whatIfResult = null;
    render();
  });

  document.getElementById('btn-depth-1')?.addEventListener('click', () => {
    state.fleetDepth = 1;
    render();
  });

  document.getElementById('btn-depth-2')?.addEventListener('click', () => {
    state.fleetDepth = 2;
    render();
  });

  document.querySelectorAll<SVGGElement>('.graph-node').forEach((g) => {
    g.addEventListener('click', () => {
      state.selectedNodeId = g.dataset.nodeId ?? null;
      render();
    });
  });

  const mcpSel = document.getElementById('mcp-tool-select') as HTMLSelectElement | null;
  mcpSel?.addEventListener('change', () => {
    state.mcpTool = mcpSel.value as McpToolName;
  });

  document.getElementById('btn-run-mcp')?.addEventListener('click', async () => {
    const args: Record<string, unknown> = { workPackageOrIssueKey: wp.workPackageId };
    if (state.mcpTool === 'simulate-ad-compliance') {
      args.adComplianceCompleted = true;
      args.recalibrateExpiredTools = true;
      args.resolveSupTraceability = true;
      args.rerouteEtopsSpareTail = true;
      args.addIndependentIaSignoff = true;
    } else if (state.mcpTool === 'inspect-fleet-impact') {
      args.maxDepth = state.fleetDepth;
    } else if (state.mcpTool === 'dispatch-rts-signoff') {
      args.controlAction = state.controlAction;
      args.actorId = state.actorId;
      args.actorName =
        state.actorId === wp.author.accountId
          ? wp.author.displayName
          : state.actorId === wp.leadEngineer.accountId
            ? wp.leadEngineer.displayName
            : wp.iaInspector.displayName;
      args.rationale = state.rationale;
    }
    state.mcpResult = await executeMcpToolCall(state.mcpTool, args);
    if (state.mcpTool === 'dispatch-rts-signoff' && state.mcpResult.ok) {
      state.workspace = await fetchWorkspaceState(wp.workPackageId);
    }
    render();
  });

  const actionSel = document.getElementById('ctrl-action') as HTMLSelectElement | null;
  actionSel?.addEventListener('change', () => {
    state.controlAction = actionSel.value as MroControlCommand;
  });

  const actorSel = document.getElementById('ctrl-actor') as HTMLSelectElement | null;
  actorSel?.addEventListener('change', () => {
    state.actorId = actorSel.value;
  });

  const rationaleEl = document.getElementById('ctrl-rationale') as HTMLTextAreaElement | null;
  rationaleEl?.addEventListener('input', () => {
    state.rationale = rationaleEl.value;
  });

  const commentEl = document.getElementById('ctrl-jira-comment') as HTMLInputElement | null;
  commentEl?.addEventListener('change', () => {
    state.postJiraComment = commentEl.checked;
  });

  document.getElementById('btn-dispatch-rts')?.addEventListener('click', async () => {
    const actorObj =
      state.actorId === wp.author.accountId
        ? wp.author
        : state.actorId === wp.leadEngineer.accountId
          ? wp.leadEngineer
          : wp.iaInspector;
    const res = await submitRtsControl({
      workPackageOrIssueKey: wp.workPackageId,
      controlAction: state.controlAction,
      actorId: actorObj.accountId,
      actorName: actorObj.displayName,
      actorRole: `${actorObj.role} · ${actorObj.certificateNumber}`,
      rationale: state.rationale,
      postJiraComment: state.postJiraComment
    });
    if (res.ok) {
      state.workspace = await fetchWorkspaceState(wp.workPackageId);
      state.controlFeedback = {
        ok: true,
        text: `Sealed SHA-256 RTS entry #${res.ledger[res.ledger.length - 1].seq} (${state.controlAction}) for ${wp.workPackageId}.`
      };
    } else {
      state.controlFeedback = {
        ok: false,
        text: res.error ?? 'Control dispatch rejected.'
      };
    }
    render();
  });

  document.getElementById('btn-tamper-drill')?.addEventListener('click', () => {
    if (state.tamperDrillActive) {
      state.tamperDrillActive = false;
      state.tamperedLedger = null;
    } else {
      const currentLedger = state.workspace?.rtsLedgers[wp.workPackageId] ?? [];
      state.tamperDrillActive = true;
      state.tamperedLedger = tamperRtsForDrill(currentLedger);
    }
    render();
  });

  document.getElementById('btn-export-md')?.addEventListener('click', async () => {
    const brief = await generateAirworthinessBrief(wp.workPackageId);
    state.exportFormat = 'markdown';
    state.exportText = brief.markdown;
    render();
  });

  document.getElementById('btn-export-adf')?.addEventListener('click', async () => {
    const brief = await generateAirworthinessBrief(wp.workPackageId);
    state.exportFormat = 'adf';
    state.exportText = JSON.stringify(brief.adf, null, 2);
    render();
  });
}

async function boot(): Promise<void> {
  state.workspace = await fetchWorkspaceState('WP-2026-441');
  render();
}

void boot();
