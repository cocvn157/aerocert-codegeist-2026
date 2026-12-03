import type {
  FleetGraphEdge,
  FleetGraphNode,
  FleetImpactAnalysis,
  GateStatus,
  WorkPackageEvaluation,
  WorkPackageRecord
} from './types';

function routeStatus(
  criticality: 'ETOPS_CRITICAL' | 'TRUNK_LINE' | 'REGIONAL_FEEDER',
  overallImpact: number,
  spareAssigned: boolean
): GateStatus {
  if (criticality === 'ETOPS_CRITICAL' && !spareAssigned && overallImpact >= 55) return 'FAIL';
  if (criticality === 'ETOPS_CRITICAL' || overallImpact >= 45) return 'WARN';
  return 'PASS';
}

export function buildFleetImpactGraph(
  wp: WorkPackageRecord,
  evaluation: WorkPackageEvaluation,
  maxDepth: 1 | 2 = 2
): FleetImpactAnalysis {
  const nodes: FleetGraphNode[] = [];
  const edges: FleetGraphEdge[] = [];

  const wpStatus: GateStatus =
    evaluation.verdict === 'CLEARED_FOR_RTS'
      ? 'PASS'
      : evaluation.verdict === 'CONDITIONAL_MEL_HOLD'
        ? 'WARN'
        : 'FAIL';

  const adGateStatus = evaluation.gates[0]?.status ?? wpStatus;
  const fleetGateStatus = evaluation.gates[2]?.status ?? wpStatus;

  const wpNodeId = `wp:${wp.workPackageId}`;
  const adNodeId = `ad:${wp.directives[0]?.directiveId ?? 'AD-NONE'}`;
  const tailNodeId = wp.tailGraphNodeId;

  nodes.push({
    id: wpNodeId,
    label: `${wp.workPackageId} (${wp.jiraIssueKey})`,
    kind: 'workpackage',
    status: wpStatus,
    x: 112,
    y: 92,
    meta: `${wp.checkType} · Score ${evaluation.readinessScore}/100`
  });

  nodes.push({
    id: adNodeId,
    label: wp.directives[0]?.directiveId ?? 'AD/SB Clear',
    kind: 'directive',
    status: adGateStatus,
    x: 112,
    y: 214,
    meta: wp.directives[0]
      ? `${wp.directives[0].ataChapter} · ${wp.directives[0].remainingFlightHours} FH rem`
      : 'All ADs compliant'
  });

  nodes.push({
    id: tailNodeId,
    label: `${wp.tailNumber} · ${wp.aircraftType.split(' ')[1] ?? wp.aircraftType}`,
    kind: 'tail',
    status: fleetGateStatus,
    x: 356,
    y: 152,
    meta: `${wp.hangarBay} (${wp.stationCode}) · Impact ${evaluation.fleetImpactScore}/100`
  });

  edges.push({
    from: wpNodeId,
    to: tailNodeId,
    label: wp.spareTailAssigned ? 'SPARE COVERED' : `${wp.aogHoldHours}h AOG`,
    status: wpStatus
  });
  edges.push({
    from: adNodeId,
    to: tailNodeId,
    label: wp.directives[0]?.complianceStatus ?? 'COMPLIANT',
    status: adGateStatus
  });

  const deps = wp.fleetDependents.slice(0, 3);
  const depYPositions = deps.length === 1 ? [152] : deps.length === 2 ? [92, 214] : [58, 152, 246];
  const seenTeams = new Set<string>();
  const affectedTeams: string[] = [];

  deps.forEach((dep, idx) => {
    const depStatus = routeStatus(dep.criticality, evaluation.fleetImpactScore, wp.spareTailAssigned);
    const y = depYPositions[idx] ?? 152;
    nodes.push({
      id: dep.graphNodeId,
      label: dep.routeLabel,
      kind: 'route',
      criticality: dep.criticality,
      status: depStatus,
      x: 616,
      y,
      meta: `${dep.criticality} · ${dep.dailyPassengers} pax/day · ${dep.dependencyKind}`
    });
    edges.push({
      from: tailNodeId,
      to: dep.graphNodeId,
      label: dep.dailyPassengers > 0 ? `${dep.dailyPassengers} pax` : 'ROTABLE',
      status: depStatus
    });

    if (!seenTeams.has(dep.teamGraphNodeId)) {
      seenTeams.add(dep.teamGraphNodeId);
      affectedTeams.push(dep.teamName);
      if (maxDepth === 2) {
        nodes.push({
          id: dep.teamGraphNodeId,
          label: dep.teamName,
          kind: 'team',
          status: depStatus,
          x: 842,
          y,
          meta: `Teamwork Graph Team · ${dep.teamGraphNodeId}`
        });
        edges.push({
          from: dep.graphNodeId,
          to: dep.teamGraphNodeId,
          label: 'OWNED BY',
          status: depStatus
        });
      }
    } else if (maxDepth === 2) {
      edges.push({
        from: dep.graphNodeId,
        to: dep.teamGraphNodeId,
        label: 'OWNED BY',
        status: depStatus
      });
    }
  });

  const etopsCriticalCount = wp.fleetDependents.filter((d) => d.criticality === 'ETOPS_CRITICAL').length;
  const totalDailyPassengers = wp.fleetDependents.reduce((sum, d) => sum + d.dailyPassengers, 0);

  return {
    workPackageId: wp.workPackageId,
    tailNumber: wp.tailNumber,
    rootTailGraphId: wp.tailGraphNodeId,
    fleetImpactScore: evaluation.fleetImpactScore,
    etopsCriticalCount,
    totalDailyPassengers,
    affectedTeams,
    nodes,
    edges
  };
}
