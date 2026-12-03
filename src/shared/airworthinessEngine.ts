import type {
  AirworthinessVerdict,
  GateCheckResult,
  GateStatus,
  LedgerVerificationResult,
  MroControlCommand,
  RtsLedgerEntry,
  WhatIfComplianceInput,
  WhatIfComplianceResult,
  WorkPackageEvaluation,
  WorkPackageRecord
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function evaluateAdComplianceGate(wp: WorkPackageRecord): {
  gate: GateCheckResult;
  overdueAdCount: number;
} {
  const findings: string[] = [];
  let score = 30;
  let status: GateStatus = 'PASS';
  let overdueAdCount = 0;

  for (const ad of wp.directives) {
    const isOverdue =
      ad.complianceStatus === 'OVERDUE' ||
      ad.remainingFlightHours <= 0 ||
      ad.remainingCycles <= 0;
    const isDueSoon =
      !isOverdue &&
      (ad.complianceStatus === 'DUE_SOON' ||
        ad.remainingFlightHours <= 20 ||
        ad.remainingCycles <= 10);

    if (isOverdue) {
      overdueAdCount += 1;
      score -= 22;
      status = 'FAIL';
      findings.push(
        `${ad.directiveId} (${ad.ataChapter}) is OVERDUE (${ad.remainingFlightHours} FH / ${ad.remainingCycles} CYC remaining) — mandatory grounding until accomplished.`
      );
    } else if (isDueSoon) {
      score -= 8;
      if (status === 'PASS') status = 'WARN';
      findings.push(
        `${ad.directiveId} (${ad.ataChapter}) is DUE SOON (${ad.remainingFlightHours} FH / ${ad.remainingCycles} CYC remaining).`
      );
    }
  }

  if (findings.length === 0) {
    const minFh = Math.min(...wp.directives.map((d) => d.remainingFlightHours));
    findings.push(
      `All ${wp.directives.length} mandatory AD/SB item(s) compliant; minimum remaining margin ${minFh} FH.`
    );
  }

  return {
    overdueAdCount,
    gate: {
      id: 'AD_COMPLIANCE_LOCK',
      title: 'Airworthiness Directive (AD) & SB Compliance Lock',
      weight: 30,
      score: clamp(score, 0, 30),
      status,
      summary:
        status === 'PASS'
          ? `${wp.directives.length} AD/SB compliant on ${wp.tailNumber}`
          : findings[0],
      findings,
      remediation:
        status === 'PASS'
          ? 'All FAA/EASA Airworthiness Directives and OEM Service Bulletins are within compliance intervals.'
          : 'Complete overdue AD/SB task card inspection and log compliance sign-off before releasing aircraft.'
    }
  };
}

function evaluateToolingTraceabilityGate(wp: WorkPackageRecord): {
  gate: GateCheckResult;
  expiredToolCount: number;
  supMismatchCount: number;
} {
  const findings: string[] = [];
  let score = 25;
  let status: GateStatus = 'PASS';
  let expiredToolCount = 0;
  let supMismatchCount = 0;

  for (const tool of wp.calibratedTools) {
    const expired = tool.status === 'EXPIRED' || tool.daysRemaining < 0;
    const expiringSoon = !expired && (tool.status === 'EXPIRING_SOON' || tool.daysRemaining <= 7);

    if (expired) {
      expiredToolCount += 1;
      score -= 12;
      status = 'FAIL';
      findings.push(
        `Tool ${tool.toolId} (${tool.instrumentName}) NIST calibration EXPIRED (${tool.daysRemaining}d; cert ${tool.nistCertificateId}).`
      );
    } else if (expiringSoon) {
      score -= 5;
      if (status === 'PASS') status = 'WARN';
      findings.push(
        `Tool ${tool.toolId} NIST calibration expires in ${tool.daysRemaining}d (${tool.expiresAtUtc.slice(0, 10)}).`
      );
    }
  }

  for (const part of wp.serializedParts) {
    if (part.supMismatch || !part.form8130Verified) {
      supMismatchCount += 1;
      score -= 13;
      status = 'FAIL';
      findings.push(
        `Serialized part ${part.partNumber} (${part.serialNumber}) failed FAA 8130-3 / SUP check (${part.form8130TagId}).`
      );
    }
  }

  if (findings.length === 0) {
    findings.push(
      `All ${wp.calibratedTools.length} NIST tool(s) calibrated and ${wp.serializedParts.length} serialized part(s) verified via FAA 8130-3 / EASA Form 1.`
    );
  }

  return {
    expiredToolCount,
    supMismatchCount,
    gate: {
      id: 'TOOLING_TRACEABILITY_GATE',
      title: 'Calibrated Tooling & 8130-3 Traceability Gate',
      weight: 25,
      score: clamp(score, 0, 25),
      status,
      summary:
        status === 'PASS'
          ? `${wp.calibratedTools.length} NIST tools valid, ${wp.serializedParts.length} 8130-3 tags verified`
          : findings[0],
      findings,
      remediation:
        status === 'PASS'
          ? 'Tool calibration certificates and serialized rotable traceability tags satisfy 14 CFR § 145.109.'
          : 'Quarantine expired NIST tools, swap calibrated instruments, and attach verified FAA Form 8130-3 / EASA Form 1 tags.'
    }
  };
}

export function computeFleetImpactScore(wp: WorkPackageRecord): number {
  const holdWeight = clamp(wp.aogHoldHours * 2.1, 0, 32);
  let routeWeight = 0;
  let totalPax = 0;

  for (const dep of wp.fleetDependents) {
    totalPax += dep.dailyPassengers;
    const critFactor =
      dep.criticality === 'ETOPS_CRITICAL' ? 14 : dep.criticality === 'TRUNK_LINE' ? 8 : 4;
    const kindFactor =
      dep.dependencyKind === 'PARTS_POOL'
        ? 1.25
        : dep.dependencyKind === 'NDT_CELL'
          ? 1.15
          : 1.0;
    routeWeight += critFactor * kindFactor;
  }

  const paxWeight = clamp(totalPax / 22, 0, 26);
  const etopsPenalty = wp.etopsCertified && !wp.spareTailAssigned ? 14 : 0;
  const mitigationFactor = wp.spareTailAssigned ? 0.38 : 1.0;

  return Math.round(
    clamp((holdWeight + clamp(routeWeight, 0, 38) + paxWeight + etopsPenalty) * mitigationFactor, 0, 100)
  );
}

function evaluateFleetImpactGate(wp: WorkPackageRecord): {
  gate: GateCheckResult;
  fleetImpactScore: number;
} {
  const fleetImpactScore = computeFleetImpactScore(wp);
  const etopsCount = wp.fleetDependents.filter((d) => d.criticality === 'ETOPS_CRITICAL').length;
  const totalPax = wp.fleetDependents.reduce((sum, d) => sum + d.dailyPassengers, 0);
  const findings: string[] = [];
  let score = 20;
  let status: GateStatus = 'PASS';

  if (fleetImpactScore >= 70 && !wp.spareTailAssigned) {
    score -= 12;
    status = 'FAIL';
    findings.push(
      `High ETOPS fleet disruption (${fleetImpactScore}/100): ${etopsCount} ETOPS-critical link(s), ${totalPax} daily pax exposed, ${wp.aogHoldHours}h AOG hold without spare tail.`
    );
  } else if (fleetImpactScore >= 40) {
    score -= 6;
    status = 'WARN';
    findings.push(
      `Moderate fleet impact (${fleetImpactScore}/100) across ${wp.fleetDependents.length} Teamwork Graph route/pool nodes (${totalPax} daily pax).`
    );
  } else {
    findings.push(
      `Contained fleet impact (${fleetImpactScore}/100); spare tail assigned=${wp.spareTailAssigned}, ${totalPax} daily pax covered.`
    );
  }

  return {
    fleetImpactScore,
    gate: {
      id: 'FLEET_TEAMWORK_IMPACT',
      title: 'Teamwork Graph Fleet & Tail-Dependency Impact',
      weight: 20,
      score: clamp(score, 0, 20),
      status,
      summary: `${fleetImpactScore}/100 impact · ${etopsCount} ETOPS · ${totalPax} pax/day`,
      findings,
      remediation:
        status === 'PASS'
          ? 'Teamwork Graph route coverage and specialist hangar staffing are balanced.'
          : 'Assign an ETOPS-qualified spare tail and synchronize NDT/Avionics bay handoffs in Teamwork Graph.'
    }
  };
}

function evaluateRiiQuorumGate(
  wp: WorkPackageRecord,
  ledger: RtsLedgerEntry[],
  verification: LedgerVerificationResult
): {
  gate: GateCheckResult;
  hasMechanicRii: boolean;
  hasIndependentIaRii: boolean;
  authorSoloSignoffBlocked: boolean;
} {
  const findings: string[] = [];
  let score = 25;
  let status: GateStatus = 'PASS';

  const hasMechanicRii = wp.riiSignoffs.some((s) => s.role === 'AP_MECHANIC');
  const independentIaSignoffs = wp.riiSignoffs.filter(
    (s) => s.role === 'IA_INSPECTOR' && s.accountId !== wp.author.accountId
  );
  const hasIndependentIaRii = independentIaSignoffs.length > 0;
  const authorSoloSignoffBlocked = hasMechanicRii && !hasIndependentIaRii;

  if (!hasMechanicRii) {
    score -= 10;
    status = 'FAIL';
    findings.push('Missing certified A&P Mechanic RII primary sign-off.');
  }

  if (!hasIndependentIaRii) {
    score -= 15;
    status = 'FAIL';
    findings.push(
      `Missing independent Certified IA Inspector RII witness (author ${wp.author.displayName} cannot solo-sign Return-to-Service).`
    );
  }

  if (!wp.previousRtsSignoffId.startsWith('RTS-')) {
    score -= 6;
    status = 'FAIL';
    findings.push('Missing valid prior Return-to-Service chain anchor ID.');
  }

  if (!verification.valid) {
    score -= 18;
    status = 'FAIL';
    findings.push(`SHA-256 RTS ledger integrity check failed: ${verification.reason}`);
  }

  if (findings.length === 0) {
    findings.push(
      `Dual-inspector RII quorum satisfied (A&P + independent IA); SHA-256 RTS ledger verified (${ledger.length} entries).`
    );
  }

  return {
    hasMechanicRii,
    hasIndependentIaRii,
    authorSoloSignoffBlocked,
    gate: {
      id: 'RII_QUORUM_RTS_LEDGER',
      title: 'Dual-Inspector RII Quorum & SHA-256 RTS Ledger',
      weight: 25,
      score: clamp(score, 0, 25),
      status,
      summary:
        status === 'PASS'
          ? `RII 2/2 quorum verified · ${ledger.length} ledger entry(s)`
          : findings[0],
      findings,
      remediation:
        status === 'PASS'
          ? 'RII dual-inspector separation-of-duties and SHA-256 RTS ledger chain are intact.'
          : 'Obtain independent Certified IA Inspector RII co-sign distinct from work-package author and verify RTS ledger.'
    }
  };
}

export function evaluateWorkPackage(
  wp: WorkPackageRecord,
  ledger: RtsLedgerEntry[],
  verification: LedgerVerificationResult
): WorkPackageEvaluation {
  const adResult = evaluateAdComplianceGate(wp);
  const toolingResult = evaluateToolingTraceabilityGate(wp);
  const fleetResult = evaluateFleetImpactGate(wp);
  const riiResult = evaluateRiiQuorumGate(wp, ledger, verification);

  const gates = [adResult.gate, toolingResult.gate, fleetResult.gate, riiResult.gate];
  const readinessScore = clamp(
    gates.reduce((sum, g) => sum + g.score, 0),
    0,
    100
  );

  const hardBlockers: string[] = [];
  if (adResult.overdueAdCount > 0) {
    hardBlockers.push(`${adResult.overdueAdCount} overdue Airworthiness Directive(s)`);
  }
  if (toolingResult.expiredToolCount > 0) {
    hardBlockers.push(`${toolingResult.expiredToolCount} expired NIST-calibrated tool(s)`);
  }
  if (toolingResult.supMismatchCount > 0) {
    hardBlockers.push(`${toolingResult.supMismatchCount} suspected-unapproved-part / 8130-3 mismatch(es)`);
  }
  if (!riiResult.hasIndependentIaRii) {
    hardBlockers.push('Independent Certified IA Inspector RII co-sign required');
  }
  if (!verification.valid) {
    hardBlockers.push('RTS SHA-256 ledger integrity violation');
  }

  let verdict: AirworthinessVerdict = 'CLEARED_FOR_RTS';
  let recommendedControl: MroControlCommand = 'sign_rts_release';

  const hasFail = gates.some((g) => g.status === 'FAIL');
  const hasWarn = gates.some((g) => g.status === 'WARN');

  if (
    hasFail ||
    adResult.overdueAdCount > 0 ||
    toolingResult.supMismatchCount > 0 ||
    !verification.valid
  ) {
    verdict = 'BLOCKED_OVERDUE_AD';
    recommendedControl =
      toolingResult.expiredToolCount > 0 && adResult.overdueAdCount === 0
        ? 'quarantine_uncalibrated_tool'
        : 'ground_aircraft_hold';
  } else if (hasWarn || readinessScore < 85) {
    verdict = 'CONDITIONAL_MEL_HOLD';
    recommendedControl =
      toolingResult.expiredToolCount > 0 ? 'quarantine_uncalibrated_tool' : 'ground_aircraft_hold';
  }

  return {
    workPackageId: wp.workPackageId,
    jiraIssueKey: wp.jiraIssueKey,
    tailNumber: wp.tailNumber,
    readinessScore,
    fleetImpactScore: fleetResult.fleetImpactScore,
    verdict,
    recommendedControl,
    hardBlockers,
    overdueAdCount: adResult.overdueAdCount,
    expiredToolCount: toolingResult.expiredToolCount,
    supMismatchCount: toolingResult.supMismatchCount,
    authorSoloSignoffBlocked: riiResult.authorSoloSignoffBlocked,
    hasMechanicRii: riiResult.hasMechanicRii,
    hasIndependentIaRii: riiResult.hasIndependentIaRii,
    gates
  };
}

export function simulateAdCompliance(
  wp: WorkPackageRecord,
  input: WhatIfComplianceInput,
  ledger: RtsLedgerEntry[],
  verification: LedgerVerificationResult
): WhatIfComplianceResult {
  const before = evaluateWorkPackage(wp, ledger, verification);
  const cloned = JSON.parse(JSON.stringify(wp)) as WorkPackageRecord;
  const appliedActions: string[] = [];

  if (input.adComplianceCompleted) {
    cloned.directives = cloned.directives.map((d) => ({
      ...d,
      remainingFlightHours: Math.max(d.remainingFlightHours, d.recurringIntervalHours),
      remainingCycles: Math.max(d.remainingCycles, 250),
      complianceStatus: 'COMPLIANT'
    }));
    appliedActions.push('Marked overdue/due-soon AD/SB task cards accomplished');
  }

  if (input.recalibrateExpiredTools) {
    cloned.calibratedTools = cloned.calibratedTools.map((t) => ({
      ...t,
      daysRemaining: Math.max(t.daysRemaining, 180),
      expiresAtUtc: '2027-06-03T00:00:00Z',
      status: 'VALID'
    }));
    appliedActions.push('Swapped/recalibrated NIST torque & NDT instruments (180d margin)');
  }

  if (input.resolveSupTraceability) {
    cloned.serializedParts = cloned.serializedParts.map((p) => ({
      ...p,
      form8130Verified: true,
      supMismatch: false,
      form8130TagId: p.form8130Verified ? p.form8130TagId : `FAA-8130-3-VERIFIED-${p.serialNumber}`
    }));
    appliedActions.push('Verified FAA 8130-3 / EASA Form 1 serial traceability (0 SUP mismatches)');
  }

  if (input.rerouteEtopsSpareTail) {
    cloned.spareTailAssigned = true;
    cloned.aogHoldHours = Math.min(cloned.aogHoldHours, 3);
    appliedActions.push('Assigned airworthy ETOPS spare tail & compressed AOG bay hold');
  }

  if (input.addIndependentIaSignoff) {
    const alreadyHasIa = cloned.riiSignoffs.some(
      (s) => s.role === 'IA_INSPECTOR' && s.accountId !== cloned.author.accountId
    );
    if (!alreadyHasIa) {
      cloned.riiSignoffs.push({
        accountId: cloned.iaInspector.accountId,
        displayName: cloned.iaInspector.displayName,
        role: 'IA_INSPECTOR',
        certificateNumber: cloned.iaInspector.certificateNumber,
        graphNodeId: cloned.iaInspector.graphNodeId,
        signedAtUtc: '2026-12-03T09:20:00Z'
      });
    }
    appliedActions.push(
      `Added independent IA RII witness (${cloned.iaInspector.displayName} · ${cloned.iaInspector.certificateNumber})`
    );
  }

  const after = evaluateWorkPackage(cloned, ledger, verification);
  const recommendations: string[] = [];

  if (after.overdueAdCount > 0) {
    recommendations.push('Complete overdue Airworthiness Directive inspection before towing aircraft.');
  }
  if (after.expiredToolCount > 0) {
    recommendations.push('Quarantine expired NIST tools and re-torque affected fasteners.');
  }
  if (after.supMismatchCount > 0) {
    recommendations.push('Quarantine suspected unapproved part and install 8130-3 certified unit.');
  }
  if (!after.hasIndependentIaRii) {
    recommendations.push('Require independent Certified IA Inspector RII co-sign.');
  }
  if (recommendations.length === 0) {
    recommendations.push('All 4 Part 145 gates satisfied — eligible for sign_rts_release.');
  }

  return {
    workPackageId: wp.workPackageId,
    appliedActions,
    before,
    after,
    scoreDelta: after.readinessScore - before.readinessScore,
    fleetImpactDelta: after.fleetImpactScore - before.fleetImpactScore,
    recommendations
  };
}
