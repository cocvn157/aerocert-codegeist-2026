import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateWorkPackage } from '../src/shared/airworthinessEngine';
import { cloneWorkPackages, findWorkPackageByKeyOrId } from '../src/shared/fixtures';
import { buildFleetImpactGraph } from '../src/shared/fleetGraph';
import {
  appendRtsReceipt,
  buildSeedLedgers,
  exportAirworthinessBriefAdf,
  exportAirworthinessBriefMarkdown,
  sha256Hex,
  tamperRtsForDrill,
  verifyRtsChain
} from '../src/shared/rtsLedger';

test('sha256Hex matches FIPS 180-4 test vectors', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.equal(
    sha256Hex(''),
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );
});

test('buildSeedLedgers creates valid genesis-linked chains for WP-2026-441 and WP-2026-442', () => {
  const wps = cloneWorkPackages();
  const ledgers = buildSeedLedgers(wps);

  assert.equal(ledgers['WP-2026-441'].length, 1);
  assert.equal(ledgers['WP-2026-442'].length, 1);
  assert.equal(ledgers['WP-2026-443'].length, 0);

  const v441 = verifyRtsChain(ledgers['WP-2026-441']);
  const v442 = verifyRtsChain(ledgers['WP-2026-442']);
  assert.equal(v441.valid, true);
  assert.equal(v442.valid, true);
  assert.equal(v442.entryCount, 1);
});

test('appendRtsReceipt enforces RII separation of duties against author for sign_rts_release', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  const res = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'sign_rts_release',
    actorId: wp.author.accountId,
    actorName: wp.author.displayName,
    rationale: 'Attempting author solo RTS sign-off'
  });

  assert.equal(res.ok, false);
  assert.match(res.error ?? '', /separation-of-duties/i);
});

test('appendRtsReceipt blocks sign_rts_release when hardBlockers exist', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  const res = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'sign_rts_release',
    actorId: wp.iaInspector.accountId,
    actorName: wp.iaInspector.displayName,
    rationale: 'Attempting premature RTS on overdue AD aircraft'
  });

  assert.equal(res.ok, false);
  assert.match(res.error ?? '', /hard blockers/i);
});

test('appendRtsReceipt allows ground_aircraft_hold and quarantine_uncalibrated_tool on blocked aircraft', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  const qRes = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'quarantine_uncalibrated_tool',
    actorId: wp.iaInspector.accountId,
    actorName: wp.iaInspector.displayName,
    actorRole: 'Certified IA Inspector · IA-884219',
    rationale: 'Red-tagged TQ-409-CAL into Metrology Quarantine Locker 2.',
    recordedAtUtc: '2026-12-03T09:22:00Z'
  });

  assert.equal(qRes.ok, true);
  assert.equal(qRes.ledger.length, 2);
  assert.equal(qRes.ledger[1].prevHash, ledger[0].hash);
  assert.equal(qRes.verification.valid, true);
});

test('appendRtsReceipt allows independent IA Inspector to sign_rts_release on cleared WP-2026-442', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));

  const res = appendRtsReceipt(wp, ev, ledger, {
    controlAction: 'sign_rts_release',
    actorId: wp.iaInspector.accountId,
    actorName: wp.iaInspector.displayName,
    actorRole: 'Certified IA Inspector · IA-884219',
    rationale: 'Final logbook release verified after engine run-up leak check.',
    recordedAtUtc: '2026-12-03T09:30:00Z'
  });

  assert.equal(res.ok, true);
  assert.equal(res.ledger.length, 2);
  assert.equal(res.verification.valid, true);
});

test('tamperRtsForDrill breaks SHA-256 verification and causes gate 4 to fail', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const tampered = tamperRtsForDrill(ledgers[wp.workPackageId]);
  const verification = verifyRtsChain(tampered);

  assert.equal(verification.valid, false);
  assert.equal(verification.brokenAtSeq, 1);
  assert.match(verification.reason, /tamper detected/i);

  const ev = evaluateWorkPackage(wp, tampered, verification);
  assert.equal(ev.verdict, 'BLOCKED_OVERDUE_AD');
  assert.equal(ev.gates[3].status, 'FAIL');
});

test('verifyRtsChain detects prevHash tampering on second entry', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-442');
  const ledgers = buildSeedLedgers(wps);
  const ev = evaluateWorkPackage(wp, ledgers[wp.workPackageId], verifyRtsChain(ledgers[wp.workPackageId]));
  const res = appendRtsReceipt(wp, ev, ledgers[wp.workPackageId], {
    controlAction: 'sign_rts_release',
    actorId: wp.iaInspector.accountId,
    actorName: wp.iaInspector.displayName,
    rationale: 'Second signature check'
  });

  const broken = res.ledger.map((e) => ({ ...e }));
  broken[1].prevHash = 'f'.repeat(64);
  const ver = verifyRtsChain(broken);
  assert.equal(ver.valid, false);
  assert.equal(ver.brokenAtSeq, 2);
});

test('buildFleetImpactGraph returns depth-1 vs depth-2 nodes and affected specialist teams', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ev = evaluateWorkPackage(wp, [], verifyRtsChain([]));

  const depth1 = buildFleetImpactGraph(wp, ev, 1);
  const depth2 = buildFleetImpactGraph(wp, ev, 2);

  assert.equal(depth1.nodes.filter((n) => n.kind === 'team').length, 0);
  assert.equal(depth2.nodes.filter((n) => n.kind === 'team').length, 3);
  assert.equal(depth2.etopsCriticalCount, 2);
  assert.equal(depth2.totalDailyPassengers, 526);
  assert.ok(depth2.affectedTeams.includes('NDT Inspection Cell'));
});

test('exportAirworthinessBriefMarkdown and exportAirworthinessBriefAdf produce valid Jira ADF v1 and Markdown', () => {
  const wps = cloneWorkPackages();
  const wp = findWorkPackageByKeyOrId(wps, 'WP-2026-441');
  const ledgers = buildSeedLedgers(wps);
  const ledger = ledgers[wp.workPackageId];
  const ev = evaluateWorkPackage(wp, ledger, verifyRtsChain(ledger));
  const fleet = buildFleetImpactGraph(wp, ev, 2);

  const md = exportAirworthinessBriefMarkdown(wp, ev, fleet, ledger);
  const adf = exportAirworthinessBriefAdf(wp, ev, fleet, ledger);

  assert.match(md, /WP-2026-441/);
  assert.match(md, /N738AA/);
  assert.equal(adf.version, 1);
  assert.equal(adf.type, 'doc');
  assert.ok(Array.isArray(adf.content));
  assert.equal(adf.content.length, 4);
});
