import type {
  FleetImpactAnalysis,
  LedgerVerificationResult,
  MroControlCommand,
  RtsLedgerEntry,
  WorkPackageEvaluation,
  WorkPackageRecord
} from './types';

// Pure FIPS 180-4 SHA-256 (works identically in Forge Node.js runtime and browser Custom UI)
const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

function canonicalPayload(entry: Omit<RtsLedgerEntry, 'hash'>): string {
  return JSON.stringify({
    seq: entry.seq,
    workPackageId: entry.workPackageId,
    jiraIssueKey: entry.jiraIssueKey,
    tailNumber: entry.tailNumber,
    controlAction: entry.controlAction,
    verdict: entry.verdict,
    readinessScore: entry.readinessScore,
    previousRtsSignoffId: entry.previousRtsSignoffId,
    actorId: entry.actorId,
    actorName: entry.actorName,
    actorRole: entry.actorRole,
    rationale: entry.rationale,
    recordedAtUtc: entry.recordedAtUtc,
    prevHash: entry.prevHash
  });
}

export function buildSeedLedgers(workPackages: WorkPackageRecord[]): Record<string, RtsLedgerEntry[]> {
  const ledgers: Record<string, RtsLedgerEntry[]> = {};
  for (const wp of workPackages) {
    if (wp.workPackageId === 'WP-2026-442') {
      const base: Omit<RtsLedgerEntry, 'hash'> = {
        seq: 1,
        workPackageId: wp.workPackageId,
        jiraIssueKey: wp.jiraIssueKey,
        tailNumber: wp.tailNumber,
        controlAction: 'sign_rts_release',
        verdict: 'CLEARED_FOR_RTS',
        readinessScore: 100,
        previousRtsSignoffId: wp.previousRtsSignoffId,
        actorId: wp.iaInspector.accountId,
        actorName: wp.iaInspector.displayName,
        actorRole: `${wp.iaInspector.role} · ${wp.iaInspector.certificateNumber}`,
        rationale:
          'Verified AD 2025-22-04 compliance, NIST torque/ohmmeter certificates, FAA 8130-3 sensor tag, and dual A&P + IA RII signatures.',
        recordedAtUtc: '2026-12-03T08:45:00Z',
        prevHash: GENESIS_HASH
      };
      ledgers[wp.workPackageId] = [{ ...base, hash: sha256Hex(canonicalPayload(base)) }];
    } else if (wp.workPackageId === 'WP-2026-441') {
      const base: Omit<RtsLedgerEntry, 'hash'> = {
        seq: 1,
        workPackageId: wp.workPackageId,
        jiraIssueKey: wp.jiraIssueKey,
        tailNumber: wp.tailNumber,
        controlAction: 'ground_aircraft_hold',
        verdict: 'BLOCKED_OVERDUE_AD',
        readinessScore: 22,
        previousRtsSignoffId: wp.previousRtsSignoffId,
        actorId: wp.leadEngineer.accountId,
        actorName: wp.leadEngineer.displayName,
        actorRole: `${wp.leadEngineer.role} · ${wp.leadEngineer.certificateNumber}`,
        rationale:
          'Initial intake AOG hold placed: AD 2026-14-08 overdue (-14 FH), TQ-409-CAL expired (-13d), and SN-FT-884920 8130-3 SUP mismatch.',
        recordedAtUtc: '2026-12-03T08:10:00Z',
        prevHash: GENESIS_HASH
      };
      ledgers[wp.workPackageId] = [{ ...base, hash: sha256Hex(canonicalPayload(base)) }];
    } else {
      ledgers[wp.workPackageId] = [];
    }
  }
  return ledgers;
}

export function verifyRtsChain(ledger: RtsLedgerEntry[]): LedgerVerificationResult {
  if (ledger.length === 0) {
    return {
      valid: true,
      entryCount: 0,
      brokenAtSeq: null,
      reason: 'Empty RTS ledger ready for first cryptographic entry.',
      latestHash: GENESIS_HASH
    };
  }

  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < ledger.length; i++) {
    const item = ledger[i];
    if (item.seq !== i + 1) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: item.seq,
        reason: `Sequence mismatch at entry ${i + 1} (got seq=${item.seq}).`,
        latestHash: item.hash
      };
    }
    if (item.prevHash !== expectedPrev) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: item.seq,
        reason: `Broken prevHash link at entry #${item.seq}.`,
        latestHash: item.hash
      };
    }
    const { hash, ...rest } = item;
    const recomputed = sha256Hex(canonicalPayload(rest));
    if (recomputed !== hash) {
      return {
        valid: false,
        entryCount: ledger.length,
        brokenAtSeq: item.seq,
        reason: `SHA-256 digest mismatch at entry #${item.seq} (tamper detected).`,
        latestHash: hash
      };
    }
    expectedPrev = hash;
  }

  return {
    valid: true,
    entryCount: ledger.length,
    brokenAtSeq: null,
    reason: `Verified ${ledger.length} FIPS 180-4 SHA-256 RTS ledger entry(s).`,
    latestHash: expectedPrev
  };
}

export function appendRtsReceipt(
  wp: WorkPackageRecord,
  evaluation: WorkPackageEvaluation,
  existingLedger: RtsLedgerEntry[],
  params: {
    controlAction: MroControlCommand;
    actorId: string;
    actorName: string;
    actorRole?: string;
    rationale: string;
    recordedAtUtc?: string;
  }
): {
  ok: boolean;
  error?: string;
  ledger: RtsLedgerEntry[];
  verification: LedgerVerificationResult;
} {
  const preCheck = verifyRtsChain(existingLedger);
  if (!preCheck.valid) {
    return {
      ok: false,
      error: `Cannot append to tampered RTS ledger: ${preCheck.reason}`,
      ledger: existingLedger,
      verification: preCheck
    };
  }

  const actorId = params.actorId.trim();
  const actorName = params.actorName.trim();
  const rationale = params.rationale.trim();

  if (!actorId || !actorName || !rationale) {
    return {
      ok: false,
      error: 'Inspector accountId, displayName, and airworthiness rationale are required.',
      ledger: existingLedger,
      verification: preCheck
    };
  }

  if (params.controlAction === 'sign_rts_release') {
    if (actorId === wp.author.accountId) {
      return {
        ok: false,
        error: `Part 145 RII separation-of-duties violation: work-package author ${wp.author.displayName} (${actorId}) cannot solo-sign sign_rts_release.`,
        ledger: existingLedger,
        verification: preCheck
      };
    }
    if (evaluation.hardBlockers.length > 0) {
      return {
        ok: false,
        error: `Cannot execute sign_rts_release while hard blockers remain: ${evaluation.hardBlockers.join('; ')}.`,
        ledger: existingLedger,
        verification: preCheck
      };
    }
  }

  const seq = existingLedger.length + 1;
  const prevHash = existingLedger.length > 0 ? existingLedger[existingLedger.length - 1].hash : GENESIS_HASH;
  const base: Omit<RtsLedgerEntry, 'hash'> = {
    seq,
    workPackageId: wp.workPackageId,
    jiraIssueKey: wp.jiraIssueKey,
    tailNumber: wp.tailNumber,
    controlAction: params.controlAction,
    verdict: evaluation.verdict,
    readinessScore: evaluation.readinessScore,
    previousRtsSignoffId: wp.previousRtsSignoffId,
    actorId,
    actorName,
    actorRole: params.actorRole?.trim() || 'Certified IA Inspector',
    rationale,
    recordedAtUtc: params.recordedAtUtc ?? new Date().toISOString(),
    prevHash
  };

  const nextEntry: RtsLedgerEntry = {
    ...base,
    hash: sha256Hex(canonicalPayload(base))
  };
  const nextLedger = [...existingLedger, nextEntry];

  return {
    ok: true,
    ledger: nextLedger,
    verification: verifyRtsChain(nextLedger)
  };
}

export function tamperRtsForDrill(ledger: RtsLedgerEntry[]): RtsLedgerEntry[] {
  if (ledger.length === 0) return [];
  const cloned = ledger.map((e) => ({ ...e }));
  cloned[0].rationale = `${cloned[0].rationale} [TAMPERED_TEST_BYPASS]`;
  return cloned;
}

export function exportAirworthinessBriefMarkdown(
  wp: WorkPackageRecord,
  evaluation: WorkPackageEvaluation,
  fleet: FleetImpactAnalysis,
  ledger: RtsLedgerEntry[]
): string {
  const gateRows = evaluation.gates
    .map((g) => `- **${g.title}**: ${g.status} (${g.score}/${g.weight}) — ${g.summary}`)
    .join('\n');
  const latest = ledger[ledger.length - 1];
  const hashLine = latest
    ? `Seq #${latest.seq} (${latest.controlAction}) · \`${latest.hash}\``
    : 'No RTS ledger entries recorded yet.';

  return [
    `# AeroCert Part 145 Airworthiness Brief — ${wp.workPackageId} (${wp.tailNumber})`,
    `- **Jira Ticket:** ${wp.jiraIssueKey} | **Aircraft:** ${wp.aircraftType} (${wp.msn})`,
    `- **Station / Bay:** ${wp.stationCode} · ${wp.hangarBay} | **Check:** ${wp.checkType}`,
    `- **Readiness Score:** ${evaluation.readinessScore}/100 (${evaluation.verdict}) | **Recommended Control:** \`${evaluation.recommendedControl}\``,
    `- **Fleet Impact:** ${fleet.fleetImpactScore}/100 (${fleet.etopsCriticalCount} ETOPS routes, ${fleet.totalDailyPassengers} pax/day, teams: ${fleet.affectedTeams.join(', ')})`,
    '',
    '## Part 145 Gate Summary',
    gateRows,
    '',
    '## SHA-256 RTS Ledger Anchor',
    `- ${hashLine}`
  ].join('\n');
}

export function exportAirworthinessBriefAdf(
  wp: WorkPackageRecord,
  evaluation: WorkPackageEvaluation,
  fleet: FleetImpactAnalysis,
  ledger: RtsLedgerEntry[]
) {
  const latest = ledger[ledger.length - 1];
  const gateItems = evaluation.gates.map((g) => ({
    type: 'listItem',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: `${g.title}: `, marks: [{ type: 'strong' }] },
          { type: 'text', text: `${g.status} (${g.score}/${g.weight}) — ${g.summary}` }
        ]
      }
    ]
  }));

  return {
    version: 1,
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 3 },
        content: [
          {
            type: 'text',
            text: `AeroCert Part 145 Gate Brief — ${wp.workPackageId} (${wp.tailNumber} · ${wp.jiraIssueKey})`
          }
        ]
      },
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Verdict: ', marks: [{ type: 'strong' }] },
          {
            type: 'text',
            text: `${evaluation.verdict} (${evaluation.readinessScore}/100) · Recommended MCP Control: ${evaluation.recommendedControl} · Fleet Impact: ${fleet.fleetImpactScore}/100 (${fleet.totalDailyPassengers} daily pax)`
          }
        ]
      },
      {
        type: 'bulletList',
        content: gateItems
      },
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'SHA-256 RTS Ledger: ', marks: [{ type: 'strong' }] },
          {
            type: 'text',
            text: latest
              ? `Seq #${latest.seq} (${latest.controlAction}) ${latest.hash}`
              : 'No RTS ledger entries yet.'
          }
        ]
      }
    ]
  };
}
