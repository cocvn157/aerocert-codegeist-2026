import type { WorkPackageRecord } from './types';

export const SEED_WORK_PACKAGES: WorkPackageRecord[] = [
  {
    workPackageId: 'WP-2026-441',
    jiraIssueKey: 'MRO-441',
    projectKey: 'MRO',
    tailNumber: 'N738AA',
    tailGraphNodeId: 'tg:tail:n738aa',
    aircraftType: 'Boeing 737-800 NG',
    msn: 'MSN-39412',
    hangarBay: 'Hangar 4 · Bay B',
    stationCode: 'KDFW',
    checkType: 'C2-Check · Flap Track & Rudder PCU',
    title: 'N738AA Outboard Flap Track Roller & Rudder PCU Overhaul',
    evaluatedAtUtc: '2026-12-03T09:15:00Z',
    aogHoldHours: 14,
    etopsCertified: true,
    spareTailAssigned: false,
    previousRtsSignoffId: 'RTS-N738AA-2026-1119',
    teamGraphNodeId: 'tg:team:hangar4-airframe',
    author: {
      accountId: 'usr-mech-kenji',
      displayName: 'Kenji Takahashi',
      role: 'Lead A&P Mechanic',
      certificateNumber: 'AP-4190822',
      graphNodeId: 'tg:user:kenji-takahashi'
    },
    leadEngineer: {
      accountId: 'usr-eng-claire',
      displayName: 'Claire Vance',
      role: 'Part 145 Certifying Engineer',
      certificateNumber: 'CE-771029',
      graphNodeId: 'tg:user:claire-vance'
    },
    iaInspector: {
      accountId: 'usr-ia-marcus',
      displayName: 'Marcus Holloway',
      role: 'Certified IA Inspector',
      certificateNumber: 'IA-884219',
      graphNodeId: 'tg:user:marcus-holloway'
    },
    directives: [
      {
        directiveId: 'AD 2026-14-08',
        authority: 'FAA_AD',
        title: 'Outboard Flap Carriage Spindle NDT Ultrasonic Inspection',
        ataChapter: 'ATA 27-51',
        remainingFlightHours: -14,
        remainingCycles: -6,
        complianceStatus: 'OVERDUE',
        recurringIntervalHours: 1500
      },
      {
        directiveId: 'SB 737-27A1314',
        authority: 'OEM_SB',
        title: 'Rudder Power Control Unit Bearing Retainer Torque Check',
        ataChapter: 'ATA 27-21',
        remainingFlightHours: 42,
        remainingCycles: 19,
        complianceStatus: 'COMPLIANT',
        recurringIntervalHours: 2400
      }
    ],
    calibratedTools: [
      {
        toolId: 'TQ-409-CAL',
        instrumentName: 'Snap-on Digital Torque Wrench (10-100 ft-lb)',
        nistCertificateId: 'NIST-CAL-2025-8821',
        calibratedAtUtc: '2025-11-20T00:00:00Z',
        expiresAtUtc: '2026-11-20T00:00:00Z',
        daysRemaining: -13,
        status: 'EXPIRED'
      },
      {
        toolId: 'NDT-UT-218',
        instrumentName: 'Olympus Epoch 650 Ultrasonic Flaw Detector',
        nistCertificateId: 'NIST-CAL-2026-4410',
        calibratedAtUtc: '2026-09-01T00:00:00Z',
        expiresAtUtc: '2027-03-01T00:00:00Z',
        daysRemaining: 88,
        status: 'VALID'
      }
    ],
    serializedParts: [
      {
        partNumber: 'PN 114A2210-14',
        serialNumber: 'SN-FT-884920',
        description: 'Outboard Flap Track Ballscrew Actuator',
        form8130TagId: '8130-3-UNVERIFIED-902',
        form8130Verified: false,
        supMismatch: true,
        lotBatchId: 'LOT-26B-HOLD'
      },
      {
        partNumber: 'PN 251A3110-7',
        serialNumber: 'SN-PCU-40118',
        description: 'Main Rudder PCU Servo Valve Assembly',
        form8130TagId: 'FAA-8130-3-2026-77412',
        form8130Verified: true,
        supMismatch: false,
        lotBatchId: 'LOT-26A-091'
      }
    ],
    fleetDependents: [
      {
        routeId: 'route-dfw-hnl',
        routeLabel: 'DFW -> HNL ETOPS-180',
        teamName: 'NDT Inspection Cell',
        graphNodeId: 'tg:route:dfw-hnl-etops',
        teamGraphNodeId: 'tg:team:ndt-inspection',
        criticality: 'ETOPS_CRITICAL',
        dailyPassengers: 184,
        dependencyKind: 'NDT_CELL'
      },
      {
        routeId: 'route-dfw-lax',
        routeLabel: 'DFW -> LAX Trunk Rotation',
        teamName: 'Avionics Line Ops',
        graphNodeId: 'tg:route:dfw-lax-trunk',
        teamGraphNodeId: 'tg:team:avionics-line',
        criticality: 'TRUNK_LINE',
        dailyPassengers: 342,
        dependencyKind: 'AVIONICS_LINE'
      },
      {
        routeId: 'pool-737-actuators',
        routeLabel: 'KDFW Rotable Actuator Pool',
        teamName: 'Airworthiness QA',
        graphNodeId: 'tg:pool:kdfw-737-rotable',
        teamGraphNodeId: 'tg:team:airworthiness-qa',
        criticality: 'ETOPS_CRITICAL',
        dailyPassengers: 0,
        dependencyKind: 'PARTS_POOL'
      }
    ],
    riiSignoffs: [
      {
        accountId: 'usr-mech-kenji',
        displayName: 'Kenji Takahashi',
        role: 'AP_MECHANIC',
        certificateNumber: 'AP-4190822',
        graphNodeId: 'tg:user:kenji-takahashi',
        signedAtUtc: '2026-12-03T08:40:00Z'
      }
    ],
    confluenceAmmPageId: 'CONF-AMM-2751',
    confluenceTaskCardPageId: 'CONF-TC-441'
  },
  {
    workPackageId: 'WP-2026-442',
    jiraIssueKey: 'MRO-442',
    projectKey: 'MRO',
    tailNumber: 'N787DX',
    tailGraphNodeId: 'tg:tail:n787dx',
    aircraftType: 'Boeing 787-9 Dreamliner',
    msn: 'MSN-62104',
    hangarBay: 'Hangar 2 · Bay A',
    stationCode: 'KORD',
    checkType: 'A4-Check · GEnx FADEC & Bleed Air',
    title: 'N787DX Powerplant FADEC Harness & Bleed Air Valve Check',
    evaluatedAtUtc: '2026-12-03T09:15:00Z',
    aogHoldHours: 2,
    etopsCertified: true,
    spareTailAssigned: true,
    previousRtsSignoffId: 'RTS-N787DX-2026-1128',
    teamGraphNodeId: 'tg:team:powerplant-bay',
    author: {
      accountId: 'usr-mech-elena',
      displayName: 'Elena Rostova',
      role: 'Lead Powerplant Mechanic',
      certificateNumber: 'AP-5029114',
      graphNodeId: 'tg:user:elena-rostova'
    },
    leadEngineer: {
      accountId: 'usr-eng-claire',
      displayName: 'Claire Vance',
      role: 'Part 145 Certifying Engineer',
      certificateNumber: 'CE-771029',
      graphNodeId: 'tg:user:claire-vance'
    },
    iaInspector: {
      accountId: 'usr-ia-marcus',
      displayName: 'Marcus Holloway',
      role: 'Certified IA Inspector',
      certificateNumber: 'IA-884219',
      graphNodeId: 'tg:user:marcus-holloway'
    },
    directives: [
      {
        directiveId: 'AD 2025-22-04',
        authority: 'FAA_AD',
        title: 'GEnx-1B FADEC Shielded Harness Chafing Inspection',
        ataChapter: 'ATA 73-21',
        remainingFlightHours: 215,
        remainingCycles: 54,
        complianceStatus: 'COMPLIANT',
        recurringIntervalHours: 1200
      }
    ],
    calibratedTools: [
      {
        toolId: 'TQ-118-DIGI',
        instrumentName: 'Sturtevant Richmont Exacta-2 Torque Wrench',
        nistCertificateId: 'NIST-CAL-2026-5912',
        calibratedAtUtc: '2026-08-14T00:00:00Z',
        expiresAtUtc: '2027-08-14T00:00:00Z',
        daysRemaining: 254,
        status: 'VALID'
      },
      {
        toolId: 'MIL-OHM-09',
        instrumentName: 'Fluke 1587FC Bond & Insulation Meter',
        nistCertificateId: 'NIST-CAL-2026-6044',
        calibratedAtUtc: '2026-10-02T00:00:00Z',
        expiresAtUtc: '2027-10-02T00:00:00Z',
        daysRemaining: 303,
        status: 'VALID'
      }
    ],
    serializedParts: [
      {
        partNumber: 'PN 2421M40P03',
        serialNumber: 'SN-FAD-99104',
        description: 'GEnx-1B Fuel Metering Pressure Sensor',
        form8130TagId: 'FAA-8130-3-2026-88321',
        form8130Verified: true,
        supMismatch: false,
        lotBatchId: 'LOT-26C-118'
      }
    ],
    fleetDependents: [
      {
        routeId: 'route-ord-lhr',
        routeLabel: 'ORD -> LHR Transatlantic Backup',
        teamName: 'Powerplant Bay 2',
        graphNodeId: 'tg:route:ord-lhr-spare',
        teamGraphNodeId: 'tg:team:powerplant-bay',
        criticality: 'TRUNK_LINE',
        dailyPassengers: 248,
        dependencyKind: 'POWERPLANT_BAY'
      },
      {
        routeId: 'route-ord-fra',
        routeLabel: 'ORD -> FRA Scheduled Rotation',
        teamName: 'Airworthiness QA',
        graphNodeId: 'tg:route:ord-fra-rot',
        teamGraphNodeId: 'tg:team:airworthiness-qa',
        criticality: 'REGIONAL_FEEDER',
        dailyPassengers: 190,
        dependencyKind: 'AVIONICS_LINE'
      }
    ],
    riiSignoffs: [
      {
        accountId: 'usr-mech-elena',
        displayName: 'Elena Rostova',
        role: 'AP_MECHANIC',
        certificateNumber: 'AP-5029114',
        graphNodeId: 'tg:user:elena-rostova',
        signedAtUtc: '2026-12-03T07:50:00Z'
      },
      {
        accountId: 'usr-ia-marcus',
        displayName: 'Marcus Holloway',
        role: 'IA_INSPECTOR',
        certificateNumber: 'IA-884219',
        graphNodeId: 'tg:user:marcus-holloway',
        signedAtUtc: '2026-12-03T08:30:00Z'
      }
    ],
    confluenceAmmPageId: 'CONF-AMM-7321',
    confluenceTaskCardPageId: 'CONF-TC-442'
  },
  {
    workPackageId: 'WP-2026-443',
    jiraIssueKey: 'MRO-443',
    projectKey: 'MRO',
    tailNumber: 'N321UA',
    tailGraphNodeId: 'tg:tail:n321ua',
    aircraftType: 'Airbus A321neo',
    msn: 'MSN-10887',
    hangarBay: 'Hangar 1 · Bay C',
    stationCode: 'KSFO',
    checkType: 'Line MEL · SATCOM & Nose Gear',
    title: 'N321UA Ka-Band SATCOM Transceiver & Nose Wheel Steering LVDT',
    evaluatedAtUtc: '2026-12-03T09:15:00Z',
    aogHoldHours: 5,
    etopsCertified: false,
    spareTailAssigned: false,
    previousRtsSignoffId: 'RTS-N321UA-2026-1125',
    teamGraphNodeId: 'tg:team:avionics-line',
    author: {
      accountId: 'usr-mech-devon',
      displayName: 'Devon Brooks',
      role: 'Avionics Specialist',
      certificateNumber: 'AP-3381904',
      graphNodeId: 'tg:user:devon-brooks'
    },
    leadEngineer: {
      accountId: 'usr-eng-claire',
      displayName: 'Claire Vance',
      role: 'Part 145 Certifying Engineer',
      certificateNumber: 'CE-771029',
      graphNodeId: 'tg:user:claire-vance'
    },
    iaInspector: {
      accountId: 'usr-ia-priya',
      displayName: 'Priya Nair',
      role: 'Certified IA Inspector',
      certificateNumber: 'IA-910447',
      graphNodeId: 'tg:user:priya-nair'
    },
    directives: [
      {
        directiveId: 'EASA AD 2026-0192',
        authority: 'EASA_AD',
        title: 'Nose Landing Gear Steering LVDT Bracket Fatigue Check',
        ataChapter: 'ATA 32-51',
        remainingFlightHours: 14,
        remainingCycles: 8,
        complianceStatus: 'DUE_SOON',
        recurringIntervalHours: 800
      }
    ],
    calibratedTools: [
      {
        toolId: 'RF-VNA-304',
        instrumentName: 'Keysight FieldFox RF Cable & Antenna Analyzer',
        nistCertificateId: 'NIST-CAL-2025-9940',
        calibratedAtUtc: '2025-12-08T00:00:00Z',
        expiresAtUtc: '2026-12-08T00:00:00Z',
        daysRemaining: 5,
        status: 'EXPIRING_SOON'
      }
    ],
    serializedParts: [
      {
        partNumber: 'PN D23189000-02',
        serialNumber: 'SN-LVDT-7712',
        description: 'Nose Wheel Steering Dual-Channel LVDT',
        form8130TagId: 'EASA-FORM1-2026-55219',
        form8130Verified: true,
        supMismatch: false,
        lotBatchId: 'LOT-26D-044'
      }
    ],
    fleetDependents: [
      {
        routeId: 'route-sfo-ewr',
        routeLabel: 'SFO -> EWR Transcon Line',
        teamName: 'Avionics Line Ops',
        graphNodeId: 'tg:route:sfo-ewr-line',
        teamGraphNodeId: 'tg:team:avionics-line',
        criticality: 'TRUNK_LINE',
        dailyPassengers: 210,
        dependencyKind: 'AVIONICS_LINE'
      },
      {
        routeId: 'route-sfo-sea',
        routeLabel: 'SFO -> SEA Coastal Shuttle',
        teamName: 'NDT Inspection Cell',
        graphNodeId: 'tg:route:sfo-sea-shuttle',
        teamGraphNodeId: 'tg:team:ndt-inspection',
        criticality: 'REGIONAL_FEEDER',
        dailyPassengers: 162,
        dependencyKind: 'NDT_CELL'
      }
    ],
    riiSignoffs: [
      {
        accountId: 'usr-mech-devon',
        displayName: 'Devon Brooks',
        role: 'AP_MECHANIC',
        certificateNumber: 'AP-3381904',
        graphNodeId: 'tg:user:devon-brooks',
        signedAtUtc: '2026-12-03T08:55:00Z'
      }
    ],
    confluenceAmmPageId: 'CONF-AMM-3251',
    confluenceTaskCardPageId: 'CONF-TC-443'
  },
  {
    workPackageId: 'WP-2026-444',
    jiraIssueKey: 'MRO-444',
    projectKey: 'MRO',
    tailNumber: 'N777BA',
    tailGraphNodeId: 'tg:tail:n777ba',
    aircraftType: 'Boeing 777-300ER',
    msn: 'MSN-41559',
    hangarBay: 'Hangar 3 · Bay A',
    stationCode: 'KJFK',
    checkType: 'C1-Check · MLG Hydraulic Actuator',
    title: 'N777BA Main Landing Gear Retract Actuator & Seal Kit',
    evaluatedAtUtc: '2026-12-03T09:15:00Z',
    aogHoldHours: 18,
    etopsCertified: true,
    spareTailAssigned: false,
    previousRtsSignoffId: 'RTS-N777BA-2026-1112',
    teamGraphNodeId: 'tg:team:hangar4-airframe',
    author: {
      accountId: 'usr-mech-tomas',
      displayName: 'Tomas Herrera',
      role: 'Lead Hydraulics Mechanic',
      certificateNumber: 'AP-6182045',
      graphNodeId: 'tg:user:tomas-herrera'
    },
    leadEngineer: {
      accountId: 'usr-eng-claire',
      displayName: 'Claire Vance',
      role: 'Part 145 Certifying Engineer',
      certificateNumber: 'CE-771029',
      graphNodeId: 'tg:user:claire-vance'
    },
    iaInspector: {
      accountId: 'usr-ia-priya',
      displayName: 'Priya Nair',
      role: 'Certified IA Inspector',
      certificateNumber: 'IA-910447',
      graphNodeId: 'tg:user:priya-nair'
    },
    directives: [
      {
        directiveId: 'AD 2026-09-17',
        authority: 'FAA_AD',
        title: '777 MLG Retract Actuator Tie-Rod Corrosion Limit',
        ataChapter: 'ATA 32-31',
        remainingFlightHours: -4,
        remainingCycles: -2,
        complianceStatus: 'OVERDUE',
        recurringIntervalHours: 2000
      }
    ],
    calibratedTools: [
      {
        toolId: 'HYD-RIG-810',
        instrumentName: 'Skydrol 5000 PSI Hydraulic Pressure Mule',
        nistCertificateId: 'NIST-CAL-2025-7710',
        calibratedAtUtc: '2025-11-15T00:00:00Z',
        expiresAtUtc: '2026-11-15T00:00:00Z',
        daysRemaining: -18,
        status: 'EXPIRED'
      }
    ],
    serializedParts: [
      {
        partNumber: 'PN 161T1100-29',
        serialNumber: 'SN-SEAL-00941',
        description: 'MLG High-Pressure Dynamic Seal & Rod Kit',
        form8130TagId: 'SUP-QUARANTINE-004',
        form8130Verified: false,
        supMismatch: true,
        lotBatchId: 'LOT-UNVERIFIED'
      }
    ],
    fleetDependents: [
      {
        routeId: 'route-jfk-dxb',
        routeLabel: 'JFK -> DXB Ultra-Long-Haul ETOPS',
        teamName: 'Powerplant Bay 2',
        graphNodeId: 'tg:route:jfk-dxb-etops',
        teamGraphNodeId: 'tg:team:powerplant-bay',
        criticality: 'ETOPS_CRITICAL',
        dailyPassengers: 354,
        dependencyKind: 'POWERPLANT_BAY'
      },
      {
        routeId: 'pool-777-hydraulics',
        routeLabel: 'KJFK Widebody Hydraulic Pool',
        teamName: 'Airworthiness QA',
        graphNodeId: 'tg:pool:kjfk-777-hyd',
        teamGraphNodeId: 'tg:team:airworthiness-qa',
        criticality: 'ETOPS_CRITICAL',
        dailyPassengers: 0,
        dependencyKind: 'PARTS_POOL'
      }
    ],
    riiSignoffs: [
      {
        accountId: 'usr-mech-tomas',
        displayName: 'Tomas Herrera',
        role: 'AP_MECHANIC',
        certificateNumber: 'AP-6182045',
        graphNodeId: 'tg:user:tomas-herrera',
        signedAtUtc: '2026-12-03T08:15:00Z'
      }
    ],
    confluenceAmmPageId: 'CONF-AMM-3231',
    confluenceTaskCardPageId: 'CONF-TC-444'
  }
];

export function cloneWorkPackages(): WorkPackageRecord[] {
  return JSON.parse(JSON.stringify(SEED_WORK_PACKAGES)) as WorkPackageRecord[];
}

export function findWorkPackageByKeyOrId(
  workPackages: WorkPackageRecord[],
  keyOrId?: string | null
): WorkPackageRecord {
  if (!keyOrId) return workPackages[0];
  const norm = keyOrId.trim().toUpperCase();
  return (
    workPackages.find(
      (wp) =>
        wp.workPackageId.toUpperCase() === norm ||
        wp.jiraIssueKey.toUpperCase() === norm ||
        wp.tailNumber.toUpperCase() === norm
    ) ?? workPackages[0]
  );
}
