import{e as Z}from"./chunk-65QTY233.js";function me(e,t,a){return e==="ETOPS_CRITICAL"&&!a&&t>=55?"FAIL":e==="ETOPS_CRITICAL"||t>=45?"WARN":"PASS"}function F(e,t,a=2){let r=[],c=[],l=t.verdict==="CLEARED_FOR_RTS"?"PASS":t.verdict==="CONDITIONAL_MEL_HOLD"?"WARN":"FAIL",i=t.gates[0]?.status??l,n=t.gates[2]?.status??l,o=`wp:${e.workPackageId}`,f=`ad:${e.directives[0]?.directiveId??"AD-NONE"}`,p=e.tailGraphNodeId;r.push({id:o,label:`${e.workPackageId} (${e.jiraIssueKey})`,kind:"workpackage",status:l,x:112,y:92,meta:`${e.checkType} \xB7 Score ${t.readinessScore}/100`}),r.push({id:f,label:e.directives[0]?.directiveId??"AD/SB Clear",kind:"directive",status:i,x:112,y:214,meta:e.directives[0]?`${e.directives[0].ataChapter} \xB7 ${e.directives[0].remainingFlightHours} FH rem`:"All ADs compliant"}),r.push({id:p,label:`${e.tailNumber} \xB7 ${e.aircraftType.split(" ")[1]??e.aircraftType}`,kind:"tail",status:n,x:356,y:152,meta:`${e.hangarBay} (${e.stationCode}) \xB7 Impact ${t.fleetImpactScore}/100`}),c.push({from:o,to:p,label:e.spareTailAssigned?"SPARE COVERED":`${e.aogHoldHours}h AOG`,status:l}),c.push({from:f,to:p,label:e.directives[0]?.complianceStatus??"COMPLIANT",status:i});let I=e.fleetDependents.slice(0,3),k=I.length===1?[152]:I.length===2?[92,214]:[58,152,246],y=new Set,b=[];I.forEach((m,v)=>{let C=me(m.criticality,t.fleetImpactScore,e.spareTailAssigned),S=k[v]??152;r.push({id:m.graphNodeId,label:m.routeLabel,kind:"route",criticality:m.criticality,status:C,x:616,y:S,meta:`${m.criticality} \xB7 ${m.dailyPassengers} pax/day \xB7 ${m.dependencyKind}`}),c.push({from:p,to:m.graphNodeId,label:m.dailyPassengers>0?`${m.dailyPassengers} pax`:"ROTABLE",status:C}),y.has(m.teamGraphNodeId)?a===2&&c.push({from:m.graphNodeId,to:m.teamGraphNodeId,label:"OWNED BY",status:C}):(y.add(m.teamGraphNodeId),b.push(m.teamName),a===2&&(r.push({id:m.teamGraphNodeId,label:m.teamName,kind:"team",status:C,x:842,y:S,meta:`Teamwork Graph Team \xB7 ${m.teamGraphNodeId}`}),c.push({from:m.graphNodeId,to:m.teamGraphNodeId,label:"OWNED BY",status:C})))});let N=e.fleetDependents.filter(m=>m.criticality==="ETOPS_CRITICAL").length,B=e.fleetDependents.reduce((m,v)=>m+v.dailyPassengers,0);return{workPackageId:e.workPackageId,tailNumber:e.tailNumber,rootTailGraphId:e.tailGraphNodeId,fleetImpactScore:t.fleetImpactScore,etopsCriticalCount:N,totalDailyPassengers:B,affectedTeams:b,nodes:r,edges:c}}var fe=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function E(e,t){return e>>>t|e<<32-t}function W(e){let t=new TextEncoder().encode(e),a=t.length*8,r=Math.ceil((t.length+9)/64)*64,c=new Uint8Array(r);c.set(t),c[t.length]=128;let l=new DataView(c.buffer);l.setUint32(r-8,Math.floor(a/4294967296),!1),l.setUint32(r-4,a>>>0,!1);let i=new Uint32Array([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]),n=new Uint32Array(64);for(let o=0;o<r;o+=64){for(let m=0;m<16;m++)n[m]=l.getUint32(o+m*4,!1);for(let m=16;m<64;m++){let v=E(n[m-15],7)^E(n[m-15],18)^n[m-15]>>>3,C=E(n[m-2],17)^E(n[m-2],19)^n[m-2]>>>10;n[m]=n[m-16]+v+n[m-7]+C>>>0}let[f,p,I,k,y,b,N,B]=i;for(let m=0;m<64;m++){let v=E(y,6)^E(y,11)^E(y,25),C=y&b^~y&N,S=B+v+C+fe[m]+n[m]>>>0,u=E(f,2)^E(f,13)^E(f,22),h=f&p^f&I^p&I,P=u+h>>>0;B=N,N=b,b=y,y=k+S>>>0,k=I,I=p,p=f,f=S+P>>>0}i[0]=i[0]+f>>>0,i[1]=i[1]+p>>>0,i[2]=i[2]+I>>>0,i[3]=i[3]+k>>>0,i[4]=i[4]+y>>>0,i[5]=i[5]+b>>>0,i[6]=i[6]+N>>>0,i[7]=i[7]+B>>>0}return Array.from(i).map(o=>o.toString(16).padStart(8,"0")).join("")}var O="0000000000000000000000000000000000000000000000000000000000000000";function G(e){return JSON.stringify({seq:e.seq,workPackageId:e.workPackageId,jiraIssueKey:e.jiraIssueKey,tailNumber:e.tailNumber,controlAction:e.controlAction,verdict:e.verdict,readinessScore:e.readinessScore,previousRtsSignoffId:e.previousRtsSignoffId,actorId:e.actorId,actorName:e.actorName,actorRole:e.actorRole,rationale:e.rationale,recordedAtUtc:e.recordedAtUtc,prevHash:e.prevHash})}function Y(e){let t={};for(let a of e)if(a.workPackageId==="WP-2026-442"){let r={seq:1,workPackageId:a.workPackageId,jiraIssueKey:a.jiraIssueKey,tailNumber:a.tailNumber,controlAction:"sign_rts_release",verdict:"CLEARED_FOR_RTS",readinessScore:100,previousRtsSignoffId:a.previousRtsSignoffId,actorId:a.iaInspector.accountId,actorName:a.iaInspector.displayName,actorRole:`${a.iaInspector.role} \xB7 ${a.iaInspector.certificateNumber}`,rationale:"Verified AD 2025-22-04 compliance, NIST torque/ohmmeter certificates, FAA 8130-3 sensor tag, and dual A&P + IA RII signatures.",recordedAtUtc:"2026-12-03T08:45:00Z",prevHash:O};t[a.workPackageId]=[{...r,hash:W(G(r))}]}else if(a.workPackageId==="WP-2026-441"){let r={seq:1,workPackageId:a.workPackageId,jiraIssueKey:a.jiraIssueKey,tailNumber:a.tailNumber,controlAction:"ground_aircraft_hold",verdict:"BLOCKED_OVERDUE_AD",readinessScore:22,previousRtsSignoffId:a.previousRtsSignoffId,actorId:a.leadEngineer.accountId,actorName:a.leadEngineer.displayName,actorRole:`${a.leadEngineer.role} \xB7 ${a.leadEngineer.certificateNumber}`,rationale:"Initial intake AOG hold placed: AD 2026-14-08 overdue (-14 FH), TQ-409-CAL expired (-13d), and SN-FT-884920 8130-3 SUP mismatch.",recordedAtUtc:"2026-12-03T08:10:00Z",prevHash:O};t[a.workPackageId]=[{...r,hash:W(G(r))}]}else t[a.workPackageId]=[];return t}function A(e){if(e.length===0)return{valid:!0,entryCount:0,brokenAtSeq:null,reason:"Empty RTS ledger ready for first cryptographic entry.",latestHash:O};let t=O;for(let a=0;a<e.length;a++){let r=e[a];if(r.seq!==a+1)return{valid:!1,entryCount:e.length,brokenAtSeq:r.seq,reason:`Sequence mismatch at entry ${a+1} (got seq=${r.seq}).`,latestHash:r.hash};if(r.prevHash!==t)return{valid:!1,entryCount:e.length,brokenAtSeq:r.seq,reason:`Broken prevHash link at entry #${r.seq}.`,latestHash:r.hash};let{hash:c,...l}=r;if(W(G(l))!==c)return{valid:!1,entryCount:e.length,brokenAtSeq:r.seq,reason:`SHA-256 digest mismatch at entry #${r.seq} (tamper detected).`,latestHash:c};t=c}return{valid:!0,entryCount:e.length,brokenAtSeq:null,reason:`Verified ${e.length} FIPS 180-4 SHA-256 RTS ledger entry(s).`,latestHash:t}}function ee(e,t,a,r){let c=A(a);if(!c.valid)return{ok:!1,error:`Cannot append to tampered RTS ledger: ${c.reason}`,ledger:a,verification:c};let l=r.actorId.trim(),i=r.actorName.trim(),n=r.rationale.trim();if(!l||!i||!n)return{ok:!1,error:"Inspector accountId, displayName, and airworthiness rationale are required.",ledger:a,verification:c};if(r.controlAction==="sign_rts_release"){if(l===e.author.accountId)return{ok:!1,error:`Part 145 RII separation-of-duties violation: work-package author ${e.author.displayName} (${l}) cannot solo-sign sign_rts_release.`,ledger:a,verification:c};if(t.hardBlockers.length>0)return{ok:!1,error:`Cannot execute sign_rts_release while hard blockers remain: ${t.hardBlockers.join("; ")}.`,ledger:a,verification:c}}let o=a.length+1,f=a.length>0?a[a.length-1].hash:O,p={seq:o,workPackageId:e.workPackageId,jiraIssueKey:e.jiraIssueKey,tailNumber:e.tailNumber,controlAction:r.controlAction,verdict:t.verdict,readinessScore:t.readinessScore,previousRtsSignoffId:e.previousRtsSignoffId,actorId:l,actorName:i,actorRole:r.actorRole?.trim()||"Certified IA Inspector",rationale:n,recordedAtUtc:r.recordedAtUtc??new Date().toISOString(),prevHash:f},I={...p,hash:W(G(p))},k=[...a,I];return{ok:!0,ledger:k,verification:A(k)}}function te(e){if(e.length===0)return[];let t=e.map(a=>({...a}));return t[0].rationale=`${t[0].rationale} [TAMPERED_TEST_BYPASS]`,t}function ae(e,t,a,r){let c=t.gates.map(n=>`- **${n.title}**: ${n.status} (${n.score}/${n.weight}) \u2014 ${n.summary}`).join(`
`),l=r[r.length-1],i=l?`Seq #${l.seq} (${l.controlAction}) \xB7 \`${l.hash}\``:"No RTS ledger entries recorded yet.";return[`# AeroCert Part 145 Airworthiness Brief \u2014 ${e.workPackageId} (${e.tailNumber})`,`- **Jira Ticket:** ${e.jiraIssueKey} | **Aircraft:** ${e.aircraftType} (${e.msn})`,`- **Station / Bay:** ${e.stationCode} \xB7 ${e.hangarBay} | **Check:** ${e.checkType}`,`- **Readiness Score:** ${t.readinessScore}/100 (${t.verdict}) | **Recommended Control:** \`${t.recommendedControl}\``,`- **Fleet Impact:** ${a.fleetImpactScore}/100 (${a.etopsCriticalCount} ETOPS routes, ${a.totalDailyPassengers} pax/day, teams: ${a.affectedTeams.join(", ")})`,"","## Part 145 Gate Summary",c,"","## SHA-256 RTS Ledger Anchor",`- ${i}`].join(`
`)}function re(e,t,a,r){let c=r[r.length-1],l=t.gates.map(i=>({type:"listItem",content:[{type:"paragraph",content:[{type:"text",text:`${i.title}: `,marks:[{type:"strong"}]},{type:"text",text:`${i.status} (${i.score}/${i.weight}) \u2014 ${i.summary}`}]}]}));return{version:1,type:"doc",content:[{type:"heading",attrs:{level:3},content:[{type:"text",text:`AeroCert Part 145 Gate Brief \u2014 ${e.workPackageId} (${e.tailNumber} \xB7 ${e.jiraIssueKey})`}]},{type:"paragraph",content:[{type:"text",text:"Verdict: ",marks:[{type:"strong"}]},{type:"text",text:`${t.verdict} (${t.readinessScore}/100) \xB7 Recommended MCP Control: ${t.recommendedControl} \xB7 Fleet Impact: ${a.fleetImpactScore}/100 (${a.totalDailyPassengers} daily pax)`}]},{type:"bulletList",content:l},{type:"paragraph",content:[{type:"text",text:"SHA-256 RTS Ledger: ",marks:[{type:"strong"}]},{type:"text",text:c?`Seq #${c.seq} (${c.controlAction}) ${c.hash}`:"No RTS ledger entries yet."}]}]}}function D(e,t,a){return Math.max(t,Math.min(a,e))}function pe(e){let t=[],a=30,r="PASS",c=0;for(let l of e.directives){let i=l.complianceStatus==="OVERDUE"||l.remainingFlightHours<=0||l.remainingCycles<=0,n=!i&&(l.complianceStatus==="DUE_SOON"||l.remainingFlightHours<=20||l.remainingCycles<=10);i?(c+=1,a-=22,r="FAIL",t.push(`${l.directiveId} (${l.ataChapter}) is OVERDUE (${l.remainingFlightHours} FH / ${l.remainingCycles} CYC remaining) \u2014 mandatory grounding until accomplished.`)):n&&(a-=8,r==="PASS"&&(r="WARN"),t.push(`${l.directiveId} (${l.ataChapter}) is DUE SOON (${l.remainingFlightHours} FH / ${l.remainingCycles} CYC remaining).`))}if(t.length===0){let l=Math.min(...e.directives.map(i=>i.remainingFlightHours));t.push(`All ${e.directives.length} mandatory AD/SB item(s) compliant; minimum remaining margin ${l} FH.`)}return{overdueAdCount:c,gate:{id:"AD_COMPLIANCE_LOCK",title:"Airworthiness Directive (AD) & SB Compliance Lock",weight:30,score:D(a,0,30),status:r,summary:r==="PASS"?`${e.directives.length} AD/SB compliant on ${e.tailNumber}`:t[0],findings:t,remediation:r==="PASS"?"All FAA/EASA Airworthiness Directives and OEM Service Bulletins are within compliance intervals.":"Complete overdue AD/SB task card inspection and log compliance sign-off before releasing aircraft."}}}function ue(e){let t=[],a=25,r="PASS",c=0,l=0;for(let i of e.calibratedTools){let n=i.status==="EXPIRED"||i.daysRemaining<0,o=!n&&(i.status==="EXPIRING_SOON"||i.daysRemaining<=7);n?(c+=1,a-=12,r="FAIL",t.push(`Tool ${i.toolId} (${i.instrumentName}) NIST calibration EXPIRED (${i.daysRemaining}d; cert ${i.nistCertificateId}).`)):o&&(a-=5,r==="PASS"&&(r="WARN"),t.push(`Tool ${i.toolId} NIST calibration expires in ${i.daysRemaining}d (${i.expiresAtUtc.slice(0,10)}).`))}for(let i of e.serializedParts)(i.supMismatch||!i.form8130Verified)&&(l+=1,a-=13,r="FAIL",t.push(`Serialized part ${i.partNumber} (${i.serialNumber}) failed FAA 8130-3 / SUP check (${i.form8130TagId}).`));return t.length===0&&t.push(`All ${e.calibratedTools.length} NIST tool(s) calibrated and ${e.serializedParts.length} serialized part(s) verified via FAA 8130-3 / EASA Form 1.`),{expiredToolCount:c,supMismatchCount:l,gate:{id:"TOOLING_TRACEABILITY_GATE",title:"Calibrated Tooling & 8130-3 Traceability Gate",weight:25,score:D(a,0,25),status:r,summary:r==="PASS"?`${e.calibratedTools.length} NIST tools valid, ${e.serializedParts.length} 8130-3 tags verified`:t[0],findings:t,remediation:r==="PASS"?"Tool calibration certificates and serialized rotable traceability tags satisfy 14 CFR \xA7 145.109.":"Quarantine expired NIST tools, swap calibrated instruments, and attach verified FAA Form 8130-3 / EASA Form 1 tags."}}}function ge(e){let t=D(e.aogHoldHours*2.1,0,32),a=0,r=0;for(let n of e.fleetDependents){r+=n.dailyPassengers;let o=n.criticality==="ETOPS_CRITICAL"?14:n.criticality==="TRUNK_LINE"?8:4,f=n.dependencyKind==="PARTS_POOL"?1.25:n.dependencyKind==="NDT_CELL"?1.15:1;a+=o*f}let c=D(r/22,0,26),l=e.etopsCertified&&!e.spareTailAssigned?14:0,i=e.spareTailAssigned?.38:1;return Math.round(D((t+D(a,0,38)+c+l)*i,0,100))}function he(e){let t=ge(e),a=e.fleetDependents.filter(n=>n.criticality==="ETOPS_CRITICAL").length,r=e.fleetDependents.reduce((n,o)=>n+o.dailyPassengers,0),c=[],l=20,i="PASS";return t>=70&&!e.spareTailAssigned?(l-=12,i="FAIL",c.push(`High ETOPS fleet disruption (${t}/100): ${a} ETOPS-critical link(s), ${r} daily pax exposed, ${e.aogHoldHours}h AOG hold without spare tail.`)):t>=40?(l-=6,i="WARN",c.push(`Moderate fleet impact (${t}/100) across ${e.fleetDependents.length} Teamwork Graph route/pool nodes (${r} daily pax).`)):c.push(`Contained fleet impact (${t}/100); spare tail assigned=${e.spareTailAssigned}, ${r} daily pax covered.`),{fleetImpactScore:t,gate:{id:"FLEET_TEAMWORK_IMPACT",title:"Teamwork Graph Fleet & Tail-Dependency Impact",weight:20,score:D(l,0,20),status:i,summary:`${t}/100 impact \xB7 ${a} ETOPS \xB7 ${r} pax/day`,findings:c,remediation:i==="PASS"?"Teamwork Graph route coverage and specialist hangar staffing are balanced.":"Assign an ETOPS-qualified spare tail and synchronize NDT/Avionics bay handoffs in Teamwork Graph."}}}function Ie(e,t,a){let r=[],c=25,l="PASS",i=e.riiSignoffs.some(p=>p.role==="AP_MECHANIC"),o=e.riiSignoffs.filter(p=>p.role==="IA_INSPECTOR"&&p.accountId!==e.author.accountId).length>0,f=i&&!o;return i||(c-=10,l="FAIL",r.push("Missing certified A&P Mechanic RII primary sign-off.")),o||(c-=15,l="FAIL",r.push(`Missing independent Certified IA Inspector RII witness (author ${e.author.displayName} cannot solo-sign Return-to-Service).`)),e.previousRtsSignoffId.startsWith("RTS-")||(c-=6,l="FAIL",r.push("Missing valid prior Return-to-Service chain anchor ID.")),a.valid||(c-=18,l="FAIL",r.push(`SHA-256 RTS ledger integrity check failed: ${a.reason}`)),r.length===0&&r.push(`Dual-inspector RII quorum satisfied (A&P + independent IA); SHA-256 RTS ledger verified (${t.length} entries).`),{hasMechanicRii:i,hasIndependentIaRii:o,authorSoloSignoffBlocked:f,gate:{id:"RII_QUORUM_RTS_LEDGER",title:"Dual-Inspector RII Quorum & SHA-256 RTS Ledger",weight:25,score:D(c,0,25),status:l,summary:l==="PASS"?`RII 2/2 quorum verified \xB7 ${t.length} ledger entry(s)`:r[0],findings:r,remediation:l==="PASS"?"RII dual-inspector separation-of-duties and SHA-256 RTS ledger chain are intact.":"Obtain independent Certified IA Inspector RII co-sign distinct from work-package author and verify RTS ledger."}}}function $(e,t,a){let r=pe(e),c=ue(e),l=he(e),i=Ie(e,t,a),n=[r.gate,c.gate,l.gate,i.gate],o=D(n.reduce((b,N)=>b+N.score,0),0,100),f=[];r.overdueAdCount>0&&f.push(`${r.overdueAdCount} overdue Airworthiness Directive(s)`),c.expiredToolCount>0&&f.push(`${c.expiredToolCount} expired NIST-calibrated tool(s)`),c.supMismatchCount>0&&f.push(`${c.supMismatchCount} suspected-unapproved-part / 8130-3 mismatch(es)`),i.hasIndependentIaRii||f.push("Independent Certified IA Inspector RII co-sign required"),a.valid||f.push("RTS SHA-256 ledger integrity violation");let p="CLEARED_FOR_RTS",I="sign_rts_release",k=n.some(b=>b.status==="FAIL"),y=n.some(b=>b.status==="WARN");return k||r.overdueAdCount>0||c.supMismatchCount>0||!a.valid?(p="BLOCKED_OVERDUE_AD",I=c.expiredToolCount>0&&r.overdueAdCount===0?"quarantine_uncalibrated_tool":"ground_aircraft_hold"):(y||o<85)&&(p="CONDITIONAL_MEL_HOLD",I=c.expiredToolCount>0?"quarantine_uncalibrated_tool":"ground_aircraft_hold"),{workPackageId:e.workPackageId,jiraIssueKey:e.jiraIssueKey,tailNumber:e.tailNumber,readinessScore:o,fleetImpactScore:l.fleetImpactScore,verdict:p,recommendedControl:I,hardBlockers:f,overdueAdCount:r.overdueAdCount,expiredToolCount:c.expiredToolCount,supMismatchCount:c.supMismatchCount,authorSoloSignoffBlocked:i.authorSoloSignoffBlocked,hasMechanicRii:i.hasMechanicRii,hasIndependentIaRii:i.hasIndependentIaRii,gates:n}}function K(e,t,a,r){let c=$(e,a,r),l=JSON.parse(JSON.stringify(e)),i=[];t.adComplianceCompleted&&(l.directives=l.directives.map(f=>({...f,remainingFlightHours:Math.max(f.remainingFlightHours,f.recurringIntervalHours),remainingCycles:Math.max(f.remainingCycles,250),complianceStatus:"COMPLIANT"})),i.push("Marked overdue/due-soon AD/SB task cards accomplished")),t.recalibrateExpiredTools&&(l.calibratedTools=l.calibratedTools.map(f=>({...f,daysRemaining:Math.max(f.daysRemaining,180),expiresAtUtc:"2027-06-03T00:00:00Z",status:"VALID"})),i.push("Swapped/recalibrated NIST torque & NDT instruments (180d margin)")),t.resolveSupTraceability&&(l.serializedParts=l.serializedParts.map(f=>({...f,form8130Verified:!0,supMismatch:!1,form8130TagId:f.form8130Verified?f.form8130TagId:`FAA-8130-3-VERIFIED-${f.serialNumber}`})),i.push("Verified FAA 8130-3 / EASA Form 1 serial traceability (0 SUP mismatches)")),t.rerouteEtopsSpareTail&&(l.spareTailAssigned=!0,l.aogHoldHours=Math.min(l.aogHoldHours,3),i.push("Assigned airworthy ETOPS spare tail & compressed AOG bay hold")),t.addIndependentIaSignoff&&(l.riiSignoffs.some(p=>p.role==="IA_INSPECTOR"&&p.accountId!==l.author.accountId)||l.riiSignoffs.push({accountId:l.iaInspector.accountId,displayName:l.iaInspector.displayName,role:"IA_INSPECTOR",certificateNumber:l.iaInspector.certificateNumber,graphNodeId:l.iaInspector.graphNodeId,signedAtUtc:"2026-12-03T09:20:00Z"}),i.push(`Added independent IA RII witness (${l.iaInspector.displayName} \xB7 ${l.iaInspector.certificateNumber})`));let n=$(l,a,r),o=[];return n.overdueAdCount>0&&o.push("Complete overdue Airworthiness Directive inspection before towing aircraft."),n.expiredToolCount>0&&o.push("Quarantine expired NIST tools and re-torque affected fasteners."),n.supMismatchCount>0&&o.push("Quarantine suspected unapproved part and install 8130-3 certified unit."),n.hasIndependentIaRii||o.push("Require independent Certified IA Inspector RII co-sign."),o.length===0&&o.push("All 4 Part 145 gates satisfied \u2014 eligible for sign_rts_release."),{workPackageId:e.workPackageId,appliedActions:i,before:c,after:n,scoreDelta:n.readinessScore-c.readinessScore,fleetImpactDelta:n.fleetImpactScore-c.fleetImpactScore,recommendations:o}}var ye=[{workPackageId:"WP-2026-441",jiraIssueKey:"MRO-441",projectKey:"MRO",tailNumber:"N738AA",tailGraphNodeId:"tg:tail:n738aa",aircraftType:"Boeing 737-800 NG",msn:"MSN-39412",hangarBay:"Hangar 4 \xB7 Bay B",stationCode:"KDFW",checkType:"C2-Check \xB7 Flap Track & Rudder PCU",title:"N738AA Outboard Flap Track Roller & Rudder PCU Overhaul",evaluatedAtUtc:"2026-12-03T09:15:00Z",aogHoldHours:14,etopsCertified:!0,spareTailAssigned:!1,previousRtsSignoffId:"RTS-N738AA-2026-1119",teamGraphNodeId:"tg:team:hangar4-airframe",author:{accountId:"usr-mech-kenji",displayName:"Kenji Takahashi",role:"Lead A&P Mechanic",certificateNumber:"AP-4190822",graphNodeId:"tg:user:kenji-takahashi"},leadEngineer:{accountId:"usr-eng-claire",displayName:"Claire Vance",role:"Part 145 Certifying Engineer",certificateNumber:"CE-771029",graphNodeId:"tg:user:claire-vance"},iaInspector:{accountId:"usr-ia-marcus",displayName:"Marcus Holloway",role:"Certified IA Inspector",certificateNumber:"IA-884219",graphNodeId:"tg:user:marcus-holloway"},directives:[{directiveId:"AD 2026-14-08",authority:"FAA_AD",title:"Outboard Flap Carriage Spindle NDT Ultrasonic Inspection",ataChapter:"ATA 27-51",remainingFlightHours:-14,remainingCycles:-6,complianceStatus:"OVERDUE",recurringIntervalHours:1500},{directiveId:"SB 737-27A1314",authority:"OEM_SB",title:"Rudder Power Control Unit Bearing Retainer Torque Check",ataChapter:"ATA 27-21",remainingFlightHours:42,remainingCycles:19,complianceStatus:"COMPLIANT",recurringIntervalHours:2400}],calibratedTools:[{toolId:"TQ-409-CAL",instrumentName:"Snap-on Digital Torque Wrench (10-100 ft-lb)",nistCertificateId:"NIST-CAL-2025-8821",calibratedAtUtc:"2025-11-20T00:00:00Z",expiresAtUtc:"2026-11-20T00:00:00Z",daysRemaining:-13,status:"EXPIRED"},{toolId:"NDT-UT-218",instrumentName:"Olympus Epoch 650 Ultrasonic Flaw Detector",nistCertificateId:"NIST-CAL-2026-4410",calibratedAtUtc:"2026-09-01T00:00:00Z",expiresAtUtc:"2027-03-01T00:00:00Z",daysRemaining:88,status:"VALID"}],serializedParts:[{partNumber:"PN 114A2210-14",serialNumber:"SN-FT-884920",description:"Outboard Flap Track Ballscrew Actuator",form8130TagId:"8130-3-UNVERIFIED-902",form8130Verified:!1,supMismatch:!0,lotBatchId:"LOT-26B-HOLD"},{partNumber:"PN 251A3110-7",serialNumber:"SN-PCU-40118",description:"Main Rudder PCU Servo Valve Assembly",form8130TagId:"FAA-8130-3-2026-77412",form8130Verified:!0,supMismatch:!1,lotBatchId:"LOT-26A-091"}],fleetDependents:[{routeId:"route-dfw-hnl",routeLabel:"DFW -> HNL ETOPS-180",teamName:"NDT Inspection Cell",graphNodeId:"tg:route:dfw-hnl-etops",teamGraphNodeId:"tg:team:ndt-inspection",criticality:"ETOPS_CRITICAL",dailyPassengers:184,dependencyKind:"NDT_CELL"},{routeId:"route-dfw-lax",routeLabel:"DFW -> LAX Trunk Rotation",teamName:"Avionics Line Ops",graphNodeId:"tg:route:dfw-lax-trunk",teamGraphNodeId:"tg:team:avionics-line",criticality:"TRUNK_LINE",dailyPassengers:342,dependencyKind:"AVIONICS_LINE"},{routeId:"pool-737-actuators",routeLabel:"KDFW Rotable Actuator Pool",teamName:"Airworthiness QA",graphNodeId:"tg:pool:kdfw-737-rotable",teamGraphNodeId:"tg:team:airworthiness-qa",criticality:"ETOPS_CRITICAL",dailyPassengers:0,dependencyKind:"PARTS_POOL"}],riiSignoffs:[{accountId:"usr-mech-kenji",displayName:"Kenji Takahashi",role:"AP_MECHANIC",certificateNumber:"AP-4190822",graphNodeId:"tg:user:kenji-takahashi",signedAtUtc:"2026-12-03T08:40:00Z"}],confluenceAmmPageId:"CONF-AMM-2751",confluenceTaskCardPageId:"CONF-TC-441"},{workPackageId:"WP-2026-442",jiraIssueKey:"MRO-442",projectKey:"MRO",tailNumber:"N787DX",tailGraphNodeId:"tg:tail:n787dx",aircraftType:"Boeing 787-9 Dreamliner",msn:"MSN-62104",hangarBay:"Hangar 2 \xB7 Bay A",stationCode:"KORD",checkType:"A4-Check \xB7 GEnx FADEC & Bleed Air",title:"N787DX Powerplant FADEC Harness & Bleed Air Valve Check",evaluatedAtUtc:"2026-12-03T09:15:00Z",aogHoldHours:2,etopsCertified:!0,spareTailAssigned:!0,previousRtsSignoffId:"RTS-N787DX-2026-1128",teamGraphNodeId:"tg:team:powerplant-bay",author:{accountId:"usr-mech-elena",displayName:"Elena Rostova",role:"Lead Powerplant Mechanic",certificateNumber:"AP-5029114",graphNodeId:"tg:user:elena-rostova"},leadEngineer:{accountId:"usr-eng-claire",displayName:"Claire Vance",role:"Part 145 Certifying Engineer",certificateNumber:"CE-771029",graphNodeId:"tg:user:claire-vance"},iaInspector:{accountId:"usr-ia-marcus",displayName:"Marcus Holloway",role:"Certified IA Inspector",certificateNumber:"IA-884219",graphNodeId:"tg:user:marcus-holloway"},directives:[{directiveId:"AD 2025-22-04",authority:"FAA_AD",title:"GEnx-1B FADEC Shielded Harness Chafing Inspection",ataChapter:"ATA 73-21",remainingFlightHours:215,remainingCycles:54,complianceStatus:"COMPLIANT",recurringIntervalHours:1200}],calibratedTools:[{toolId:"TQ-118-DIGI",instrumentName:"Sturtevant Richmont Exacta-2 Torque Wrench",nistCertificateId:"NIST-CAL-2026-5912",calibratedAtUtc:"2026-08-14T00:00:00Z",expiresAtUtc:"2027-08-14T00:00:00Z",daysRemaining:254,status:"VALID"},{toolId:"MIL-OHM-09",instrumentName:"Fluke 1587FC Bond & Insulation Meter",nistCertificateId:"NIST-CAL-2026-6044",calibratedAtUtc:"2026-10-02T00:00:00Z",expiresAtUtc:"2027-10-02T00:00:00Z",daysRemaining:303,status:"VALID"}],serializedParts:[{partNumber:"PN 2421M40P03",serialNumber:"SN-FAD-99104",description:"GEnx-1B Fuel Metering Pressure Sensor",form8130TagId:"FAA-8130-3-2026-88321",form8130Verified:!0,supMismatch:!1,lotBatchId:"LOT-26C-118"}],fleetDependents:[{routeId:"route-ord-lhr",routeLabel:"ORD -> LHR Transatlantic Backup",teamName:"Powerplant Bay 2",graphNodeId:"tg:route:ord-lhr-spare",teamGraphNodeId:"tg:team:powerplant-bay",criticality:"TRUNK_LINE",dailyPassengers:248,dependencyKind:"POWERPLANT_BAY"},{routeId:"route-ord-fra",routeLabel:"ORD -> FRA Scheduled Rotation",teamName:"Airworthiness QA",graphNodeId:"tg:route:ord-fra-rot",teamGraphNodeId:"tg:team:airworthiness-qa",criticality:"REGIONAL_FEEDER",dailyPassengers:190,dependencyKind:"AVIONICS_LINE"}],riiSignoffs:[{accountId:"usr-mech-elena",displayName:"Elena Rostova",role:"AP_MECHANIC",certificateNumber:"AP-5029114",graphNodeId:"tg:user:elena-rostova",signedAtUtc:"2026-12-03T07:50:00Z"},{accountId:"usr-ia-marcus",displayName:"Marcus Holloway",role:"IA_INSPECTOR",certificateNumber:"IA-884219",graphNodeId:"tg:user:marcus-holloway",signedAtUtc:"2026-12-03T08:30:00Z"}],confluenceAmmPageId:"CONF-AMM-7321",confluenceTaskCardPageId:"CONF-TC-442"},{workPackageId:"WP-2026-443",jiraIssueKey:"MRO-443",projectKey:"MRO",tailNumber:"N321UA",tailGraphNodeId:"tg:tail:n321ua",aircraftType:"Airbus A321neo",msn:"MSN-10887",hangarBay:"Hangar 1 \xB7 Bay C",stationCode:"KSFO",checkType:"Line MEL \xB7 SATCOM & Nose Gear",title:"N321UA Ka-Band SATCOM Transceiver & Nose Wheel Steering LVDT",evaluatedAtUtc:"2026-12-03T09:15:00Z",aogHoldHours:5,etopsCertified:!1,spareTailAssigned:!1,previousRtsSignoffId:"RTS-N321UA-2026-1125",teamGraphNodeId:"tg:team:avionics-line",author:{accountId:"usr-mech-devon",displayName:"Devon Brooks",role:"Avionics Specialist",certificateNumber:"AP-3381904",graphNodeId:"tg:user:devon-brooks"},leadEngineer:{accountId:"usr-eng-claire",displayName:"Claire Vance",role:"Part 145 Certifying Engineer",certificateNumber:"CE-771029",graphNodeId:"tg:user:claire-vance"},iaInspector:{accountId:"usr-ia-priya",displayName:"Priya Nair",role:"Certified IA Inspector",certificateNumber:"IA-910447",graphNodeId:"tg:user:priya-nair"},directives:[{directiveId:"EASA AD 2026-0192",authority:"EASA_AD",title:"Nose Landing Gear Steering LVDT Bracket Fatigue Check",ataChapter:"ATA 32-51",remainingFlightHours:14,remainingCycles:8,complianceStatus:"DUE_SOON",recurringIntervalHours:800}],calibratedTools:[{toolId:"RF-VNA-304",instrumentName:"Keysight FieldFox RF Cable & Antenna Analyzer",nistCertificateId:"NIST-CAL-2025-9940",calibratedAtUtc:"2025-12-08T00:00:00Z",expiresAtUtc:"2026-12-08T00:00:00Z",daysRemaining:5,status:"EXPIRING_SOON"}],serializedParts:[{partNumber:"PN D23189000-02",serialNumber:"SN-LVDT-7712",description:"Nose Wheel Steering Dual-Channel LVDT",form8130TagId:"EASA-FORM1-2026-55219",form8130Verified:!0,supMismatch:!1,lotBatchId:"LOT-26D-044"}],fleetDependents:[{routeId:"route-sfo-ewr",routeLabel:"SFO -> EWR Transcon Line",teamName:"Avionics Line Ops",graphNodeId:"tg:route:sfo-ewr-line",teamGraphNodeId:"tg:team:avionics-line",criticality:"TRUNK_LINE",dailyPassengers:210,dependencyKind:"AVIONICS_LINE"},{routeId:"route-sfo-sea",routeLabel:"SFO -> SEA Coastal Shuttle",teamName:"NDT Inspection Cell",graphNodeId:"tg:route:sfo-sea-shuttle",teamGraphNodeId:"tg:team:ndt-inspection",criticality:"REGIONAL_FEEDER",dailyPassengers:162,dependencyKind:"NDT_CELL"}],riiSignoffs:[{accountId:"usr-mech-devon",displayName:"Devon Brooks",role:"AP_MECHANIC",certificateNumber:"AP-3381904",graphNodeId:"tg:user:devon-brooks",signedAtUtc:"2026-12-03T08:55:00Z"}],confluenceAmmPageId:"CONF-AMM-3251",confluenceTaskCardPageId:"CONF-TC-443"},{workPackageId:"WP-2026-444",jiraIssueKey:"MRO-444",projectKey:"MRO",tailNumber:"N777BA",tailGraphNodeId:"tg:tail:n777ba",aircraftType:"Boeing 777-300ER",msn:"MSN-41559",hangarBay:"Hangar 3 \xB7 Bay A",stationCode:"KJFK",checkType:"C1-Check \xB7 MLG Hydraulic Actuator",title:"N777BA Main Landing Gear Retract Actuator & Seal Kit",evaluatedAtUtc:"2026-12-03T09:15:00Z",aogHoldHours:18,etopsCertified:!0,spareTailAssigned:!1,previousRtsSignoffId:"RTS-N777BA-2026-1112",teamGraphNodeId:"tg:team:hangar4-airframe",author:{accountId:"usr-mech-tomas",displayName:"Tomas Herrera",role:"Lead Hydraulics Mechanic",certificateNumber:"AP-6182045",graphNodeId:"tg:user:tomas-herrera"},leadEngineer:{accountId:"usr-eng-claire",displayName:"Claire Vance",role:"Part 145 Certifying Engineer",certificateNumber:"CE-771029",graphNodeId:"tg:user:claire-vance"},iaInspector:{accountId:"usr-ia-priya",displayName:"Priya Nair",role:"Certified IA Inspector",certificateNumber:"IA-910447",graphNodeId:"tg:user:priya-nair"},directives:[{directiveId:"AD 2026-09-17",authority:"FAA_AD",title:"777 MLG Retract Actuator Tie-Rod Corrosion Limit",ataChapter:"ATA 32-31",remainingFlightHours:-4,remainingCycles:-2,complianceStatus:"OVERDUE",recurringIntervalHours:2e3}],calibratedTools:[{toolId:"HYD-RIG-810",instrumentName:"Skydrol 5000 PSI Hydraulic Pressure Mule",nistCertificateId:"NIST-CAL-2025-7710",calibratedAtUtc:"2025-11-15T00:00:00Z",expiresAtUtc:"2026-11-15T00:00:00Z",daysRemaining:-18,status:"EXPIRED"}],serializedParts:[{partNumber:"PN 161T1100-29",serialNumber:"SN-SEAL-00941",description:"MLG High-Pressure Dynamic Seal & Rod Kit",form8130TagId:"SUP-QUARANTINE-004",form8130Verified:!1,supMismatch:!0,lotBatchId:"LOT-UNVERIFIED"}],fleetDependents:[{routeId:"route-jfk-dxb",routeLabel:"JFK -> DXB Ultra-Long-Haul ETOPS",teamName:"Powerplant Bay 2",graphNodeId:"tg:route:jfk-dxb-etops",teamGraphNodeId:"tg:team:powerplant-bay",criticality:"ETOPS_CRITICAL",dailyPassengers:354,dependencyKind:"POWERPLANT_BAY"},{routeId:"pool-777-hydraulics",routeLabel:"KJFK Widebody Hydraulic Pool",teamName:"Airworthiness QA",graphNodeId:"tg:pool:kjfk-777-hyd",teamGraphNodeId:"tg:team:airworthiness-qa",criticality:"ETOPS_CRITICAL",dailyPassengers:0,dependencyKind:"PARTS_POOL"}],riiSignoffs:[{accountId:"usr-mech-tomas",displayName:"Tomas Herrera",role:"AP_MECHANIC",certificateNumber:"AP-6182045",graphNodeId:"tg:user:tomas-herrera",signedAtUtc:"2026-12-03T08:15:00Z"}],confluenceAmmPageId:"CONF-AMM-3231",confluenceTaskCardPageId:"CONF-TC-444"}];function oe(){return JSON.parse(JSON.stringify(ye))}function R(e,t){if(!t)return e[0];let a=t.trim().toUpperCase();return e.find(r=>r.workPackageId.toUpperCase()===a||r.jiraIssueKey.toUpperCase()===a||r.tailNumber.toUpperCase()===a)??e[0]}var be=["sign_rts_release","ground_aircraft_hold","quarantine_uncalibrated_tool"];function z(e,t,a){let{workPackages:r,rtsLedgers:c,nowIso:l}=a;if(e==="evaluate-mro-workpackage"){let S=typeof t.workPackageOrIssueKey=="string"?t.workPackageOrIssueKey:"WP-2026-441",u=R(r,S),h=c[u.workPackageId]??[],P=A(h),g=$(u,h,P),M=F(u,g,2);return{ok:!0,tool:e,summary:`${u.workPackageId} (${u.tailNumber} \xB7 ${u.jiraIssueKey}) scored ${g.readinessScore}/100 \u2014 ${g.verdict}. Fleet impact ${g.fleetImpactScore}/100, recommended action: ${g.recommendedControl}.`,reasoningTrace:[`1. Resolved work-package ${u.workPackageId} (${u.jiraIssueKey}) on tail ${u.tailNumber} (${u.tailGraphNodeId}).`,`2. Audited ${u.directives.length} AD/SB compliance item(s): ${g.overdueAdCount} overdue.`,`3. Verified ${u.calibratedTools.length} NIST tool(s) (${g.expiredToolCount} expired) and ${u.serializedParts.length} FAA 8130-3 serialized part(s) (${g.supMismatchCount} SUP mismatch).`,`4. Computed Teamwork Graph fleet impact ${g.fleetImpactScore}/100 across ${M.etopsCriticalCount} ETOPS route(s) and ${M.totalDailyPassengers} daily pax.`,`5. Checked RII quorum (A&P=${g.hasMechanicRii}, independent IA=${g.hasIndependentIaRii}) and SHA-256 RTS ledger (${P.entryCount} entries, valid=${P.valid}).`],citations:{jiraKeys:[u.jiraIssueKey],confluenceIds:[u.confluenceAmmPageId,u.confluenceTaskCardPageId],teamworkGraphNodes:[u.tailGraphNodeId,u.teamGraphNodeId,...u.fleetDependents.map(U=>U.graphNodeId)]},data:{workPackage:u,evaluation:g,fleet:M,verification:P}}}if(e==="simulate-ad-compliance"){let S=typeof t.workPackageOrIssueKey=="string"?t.workPackageOrIssueKey:"WP-2026-441",u=R(r,S),h=c[u.workPackageId]??[],P=A(h),g=K(u,{adComplianceCompleted:!!t.adComplianceCompleted,recalibrateExpiredTools:!!t.recalibrateExpiredTools,resolveSupTraceability:!!t.resolveSupTraceability,rerouteEtopsSpareTail:!!t.rerouteEtopsSpareTail,addIndependentIaSignoff:!!t.addIndependentIaSignoff},h,P);return{ok:!0,tool:e,summary:`What-If compliance simulation for ${u.workPackageId} (${u.tailNumber}): readiness ${g.before.readinessScore} -> ${g.after.readinessScore}/100 (${g.before.verdict} -> ${g.after.verdict}), fleet impact ${g.before.fleetImpactScore} -> ${g.after.fleetImpactScore}.`,reasoningTrace:[`1. Snapshotted baseline Part 145 gates for ${u.workPackageId} (${g.before.readinessScore}/100, ${g.before.verdict}).`,`2. Applied ${g.appliedActions.length} isolated What-If override(s): ${g.appliedActions.join("; ")||"none"}.`,"3. Re-evaluated AD Lock, NIST Tooling & 8130-3 Traceability, Fleet Impact, and RII Quorum.",`4. Calculated readiness delta (${g.scoreDelta>=0?`+${g.scoreDelta}`:g.scoreDelta}) and fleet impact delta (${g.fleetImpactDelta>=0?`+${g.fleetImpactDelta}`:g.fleetImpactDelta}).`,`5. Recommended next control: ${g.after.recommendedControl}.`],citations:{jiraKeys:[u.jiraIssueKey],confluenceIds:[u.confluenceAmmPageId,u.confluenceTaskCardPageId],teamworkGraphNodes:[u.tailGraphNodeId,u.teamGraphNodeId]},data:{simulation:g}}}if(e==="inspect-fleet-impact"){let S=typeof t.workPackageOrIssueKey=="string"?t.workPackageOrIssueKey:"WP-2026-441",u=typeof t.maxDepth=="number"&&t.maxDepth===1?1:2,h=R(r,S),P=c[h.workPackageId]??[],g=A(P),M=$(h,P,g),U=F(h,M,u);return{ok:!0,tool:e,summary:`Teamwork Graph fleet impact for ${h.tailNumber} (${h.workPackageId}): ${U.fleetImpactScore}/100 across ${U.etopsCriticalCount} ETOPS route(s), ${U.totalDailyPassengers} pax/day, and ${U.affectedTeams.length} specialist team(s).`,reasoningTrace:[`1. Anchored graph traversal at ${h.tailGraphNodeId} (${h.stationCode} \xB7 ${h.hangarBay}) at depth ${u}.`,`2. Mapped ${h.fleetDependents.length} downstream fleet route/pool nodes (${U.etopsCriticalCount} ETOPS critical).`,`3. Correlated ${h.aogHoldHours}h AOG bay hold and spare-tail flag (${h.spareTailAssigned}) with ${U.totalDailyPassengers} daily pax.`,`4. Aggregated specialist hangar teams: ${U.affectedTeams.join(", ")}.`,`5. Built ${U.nodes.length}-node, ${U.edges.length}-edge fleet topology.`],citations:{jiraKeys:[h.jiraIssueKey],confluenceIds:[h.confluenceTaskCardPageId],teamworkGraphNodes:[h.tailGraphNodeId,...h.fleetDependents.map(q=>q.graphNodeId),...h.fleetDependents.map(q=>q.teamGraphNodeId)]},data:{fleet:U,evaluation:M}}}let i=typeof t.workPackageOrIssueKey=="string"?t.workPackageOrIssueKey:"WP-2026-441",n=R(r,i),o=typeof t.controlAction=="string"?t.controlAction.trim():"ground_aircraft_hold",f=be.includes(o)?o:"ground_aircraft_hold",p=c[n.workPackageId]??[],I=A(p),k=$(n,p,I),y=typeof t.actorId=="string"?t.actorId:"",b=typeof t.actorName=="string"?t.actorName:"",N=typeof t.actorRole=="string"?t.actorRole:"Certified IA Inspector",B=typeof t.rationale=="string"?t.rationale:"",m=ee(n,k,p,{controlAction:f,actorId:y,actorName:b,actorRole:N,rationale:B,recordedAtUtc:l});if(!m.ok)return{ok:!1,tool:e,summary:m.error??"RTS control dispatch rejected.",error:m.error,reasoningTrace:[`1. Evaluated ${n.workPackageId} (${n.tailNumber} \xB7 ${n.jiraIssueKey}) before executing ${f}.`,`2. Checked Part 145 RII separation of duties against author ${n.author.graphNodeId} and hard blockers.`,`3. Rejected dispatch: ${m.error}`],citations:{jiraKeys:[n.jiraIssueKey],confluenceIds:[n.confluenceAmmPageId],teamworkGraphNodes:[n.tailGraphNodeId,n.author.graphNodeId]},data:{evaluation:k,verification:m.verification}};c[n.workPackageId]=m.ledger;let v=m.ledger[m.ledger.length-1],C=$(n,m.ledger,m.verification);return{ok:!0,tool:e,summary:`Executed ${f} on ${n.workPackageId} (${n.tailNumber}); sealed SHA-256 RTS receipt #${v.seq} (${v.hash.slice(0,14)}...).`,reasoningTrace:[`1. Loaded ${n.workPackageId} (${n.tailNumber} \xB7 ${n.jiraIssueKey}) and verified preconditions for ${f}.`,`2. Confirmed certifying operator ${b} (${y}) distinct from work-package author ${n.author.accountId}.`,`3. Anchored prior RTS reference ${n.previousRtsSignoffId} for ${n.tailNumber}.`,`4. Minted FIPS 180-4 SHA-256 RTS ledger entry #${v.seq}: ${v.hash.slice(0,16)}...`,`5. Updated Part 145 gate evaluation (${C.readinessScore}/100, ${C.verdict}).`],citations:{jiraKeys:[n.jiraIssueKey],confluenceIds:[n.confluenceAmmPageId,n.confluenceTaskCardPageId],teamworkGraphNodes:[n.tailGraphNodeId,n.iaInspector.graphNodeId]},data:{receipt:v,ledger:m.ledger,verification:m.verification,evaluation:C}}}var Q=class{constructor(){Z(this,"workPackages",oe());Z(this,"rtsLedgers",Y(this.workPackages))}getWorkspaceState(t){let a=R(this.workPackages,t??"WP-2026-441"),r={},c={},l={};for(let i of this.workPackages){let n=this.rtsLedgers[i.workPackageId]??[],o=A(n),f=$(i,n,o);r[i.workPackageId]=f,c[i.workPackageId]=F(i,f,2),l[i.workPackageId]=o}return{mode:"standalone-demo",activeWorkPackageId:a.workPackageId,activeIssueKey:null,activeProjectKey:null,workPackages:this.workPackages,evaluations:r,fleetGraphs:c,rtsLedgers:this.rtsLedgers,ledgerVerifications:l}}},J=null;function ke(){let e=globalThis;return!!(e.__bridge&&e.__bridge.callBridge)}async function ie(){return J||(J=import("./out-FIMHHOLS.js")),J}var T=new Q,L=null;async function _(){if(L!==null)return L;try{if(!ke())return L=!1,!1;let e=await ie(),t=await Promise.race([e.view.getContext(),new Promise(a=>setTimeout(()=>a(null),650))]);L=!!(t&&typeof t=="object")}catch{L=!1}return L}async function H(e,t){let r=await(await ie()).invoke(e,t);return r&&typeof r=="object"&&"body"in r?r.body:r}async function j(e){if(await _())try{return await H("getWorkspaceState",{workPackageOrIssueKey:e})}catch{}return T.getWorkspaceState(e)}async function ne(e,t){if(await _())try{return await H("simulateAdCompliance",{workPackageOrIssueKey:e,simulation:t})}catch{}let r=R(T.workPackages,e),c=T.rtsLedgers[r.workPackageId]??[];return K(r,t,c,A(c))}async function se(e,t){if(await _())try{return await H("runMcpTool",{tool:e,args:t})}catch{}return z(e,t,{workPackages:T.workPackages,rtsLedgers:T.rtsLedgers,nowIso:new Date().toISOString()})}async function le(e){if(await _())try{return await H("dispatchRtsSignoff",e)}catch{}let a=R(T.workPackages,e.workPackageOrIssueKey),r=z("dispatch-rts-signoff",{workPackageOrIssueKey:a.workPackageId,controlAction:e.controlAction,actorId:e.actorId,actorName:e.actorName,actorRole:e.actorRole??"Certified IA Inspector",rationale:e.rationale},{workPackages:T.workPackages,rtsLedgers:T.rtsLedgers,nowIso:new Date().toISOString()}),c=T.rtsLedgers[a.workPackageId]??[];return{ok:r.ok,error:r.error,ledger:c,verification:A(c)}}async function X(e){if(await _())try{return await H("exportAirworthinessBrief",{workPackageOrIssueKey:e})}catch{}let a=R(T.workPackages,e),r=T.rtsLedgers[a.workPackageId]??[],c=A(r),l=$(a,r,c),i=F(a,l,2);return{workPackageId:a.workPackageId,markdown:ae(a,l,i,r),adf:re(a,l,i,r)}}var s={workspace:null,activeTab:"gates",selectedWorkPackageId:"WP-2026-441",whatIfInput:{adComplianceCompleted:!1,recalibrateExpiredTools:!1,resolveSupTraceability:!1,rerouteEtopsSpareTail:!1,addIndependentIaSignoff:!1},whatIfResult:null,fleetDepth:2,selectedNodeId:null,mcpTool:"evaluate-mro-workpackage",mcpResult:null,controlAction:"ground_aircraft_hold",actorId:"usr-ia-marcus",rationale:"Verified FAA Part 145 airworthiness gate checklist, NIST tooling calibration certificates, and 8130-3 serial traceability.",postJiraComment:!1,controlFeedback:null,tamperDrillActive:!1,tamperedLedger:null,exportFormat:null,exportText:""};function d(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function w(e){return`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',network:'<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',terminal:'<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',check:'<path d="M20 6 9 17l-5-5"/>',alert:'<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',rotate:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',clipboard:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>'}[e]}</svg>`}function Ae(e){return e==="PASS"?"badge-pass":e==="WARN"?"badge-warn":"badge-fail"}function ce(e){return e==="PASS"?"pass":e==="WARN"?"warn":"fail"}function de(e){return e==="CLEARED_FOR_RTS"?"badge-pass":e==="CONDITIONAL_MEL_HOLD"?"badge-warn":"badge-fail"}function V(e){return e==="CLEARED_FOR_RTS"?"Cleared for RTS":e==="CONDITIONAL_MEL_HOLD"?"Conditional MEL hold":"Blocked \u2014 AOG hold"}function ve(){let e=s.workspace,t=e.workPackages.find(c=>c.workPackageId===s.selectedWorkPackageId)??e.workPackages[0],a=e.evaluations[t.workPackageId],r=e.rtsLedgers[t.workPackageId]??[];return{wp:t,evaluation:a,ledger:r}}function Ce(e){return e==="PASS"?{fill:"#ECFDF5",stroke:"#15803D",text:"#14532D"}:e==="WARN"?{fill:"#FFFBEB",stroke:"#D97706",text:"#78350F"}:{fill:"#FEF2F2",stroke:"#B91C1C",text:"#7F1D1D"}}function xe(e,t){let a=F(e,t,s.fleetDepth),r=new Map;for(let i of a.nodes)r.set(i.id,i);let c=a.edges.map(i=>{let n=r.get(i.from),o=r.get(i.to);if(!n||!o)return"";let f=i.status==="FAIL"?"#B91C1C":i.status==="WARN"?"#D97706":"#94A3B8",p=Math.round((n.x+o.x)/2),I=Math.round((n.y+o.y)/2)-6;return`
        <path d="M ${n.x+74} ${n.y} C ${p} ${n.y}, ${p} ${o.y}, ${o.x-74} ${o.y}" fill="none" stroke="${f}" stroke-width="1.5" />
        <text x="${p}" y="${I}" text-anchor="middle" font-size="10" fill="#64748B" font-family="IBM Plex Mono, monospace">${d(i.label)}</text>
      `}).join(""),l=a.nodes.map(i=>{let n=Ce(i.status),o=s.selectedNodeId===i.id,f=148,p=48,I=i.x-f/2,k=i.y-p/2;return`
        <g class="graph-node" data-node-id="${d(i.id)}" style="cursor:pointer;">
          <rect x="${I}" y="${k}" width="${f}" height="${p}" rx="8" fill="${n.fill}" stroke="${o?"#0369A1":n.stroke}" stroke-width="${o?"2.5":"1.4"}" />
          <text x="${i.x}" y="${i.y-3}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${n.text}" font-family="IBM Plex Sans, sans-serif">${d(i.label.length>22?`${i.label.slice(0,21)}\u2026`:i.label)}</text>
          <text x="${i.x}" y="${i.y+13}" text-anchor="middle" font-size="10" fill="#475569" font-family="IBM Plex Mono, monospace">${d(i.kind.toUpperCase())}</text>
        </g>
      `}).join("");return`
    <svg class="graph-svg" viewBox="0 0 940 300" role="img" aria-label="Teamwork Graph aircraft tail and ETOPS fleet dependency topology">
      ${c}
      ${l}
    </svg>
  `}function we(e){return e==="AD_COMPLIANCE_LOCK"?"shield":e==="TOOLING_TRACEABILITY_GATE"?"wrench":e==="FLEET_TEAMWORK_IMPACT"?"network":"lock"}function Ue(e,t){let a=t.gates.map(o=>{let f=Math.round(o.score/o.weight*100);return`
        <article class="gate-card">
          <div class="gate-card-head">
            <div class="gate-title-wrap">
              <span class="gate-icon">${w(we(o.id))}</span>
              <h3 class="gate-title">${d(o.title)}</h3>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="mono tabular">${o.score}/${o.weight}</span>
              <span class="badge ${Ae(o.status)}">${o.status}</span>
            </div>
          </div>
          <div class="gate-score-bar">
            <div class="gate-score-fill ${ce(o.status)}" style="width:${f}%"></div>
          </div>
          <ul class="findings-list">
            ${o.findings.map(p=>`<li>${d(p)}</li>`).join("")}
          </ul>
          <div class="remediation-box">${d(o.remediation)}</div>
        </article>
      `}).join(""),r=s.whatIfResult,c=r?`
      <div class="sim-compare">
        <div>
          <div class="sim-stat-label">Before simulation</div>
          <div class="sim-stat-val tabular">${r.before.readinessScore}/100 \xB7 ${d(V(r.before.verdict))}</div>
        </div>
        <div>
          <div class="sim-stat-label">After simulation</div>
          <div class="sim-stat-val tabular">${r.after.readinessScore}/100 \xB7 ${d(V(r.after.verdict))}</div>
        </div>
        <div>
          <div class="sim-stat-label">Readiness / Fleet delta</div>
          <div class="sim-stat-val tabular">${r.scoreDelta>=0?`+${r.scoreDelta}`:r.scoreDelta} pts / ${r.fleetImpactDelta>=0?`+${r.fleetImpactDelta}`:r.fleetImpactDelta}</div>
        </div>
      </div>
      <ul class="findings-list" style="margin-bottom:12px;">
        ${r.recommendations.map(o=>`<li>${d(o)}</li>`).join("")}
      </ul>
    `:'<p class="panel-sub" style="margin-bottom:12px;">Select one or more Part 145 remediations below to preview readiness recovery without mutating Forge storage.</p>',l=e.directives.map(o=>`
      <tr>
        <td class="mono">${d(o.directiveId)}</td>
        <td>${d(o.ataChapter)} \xB7 ${d(o.title)}</td>
        <td class="mono tabular">${o.remainingFlightHours} FH / ${o.remainingCycles} CYC</td>
        <td><span class="badge ${o.complianceStatus==="COMPLIANT"?"badge-pass":o.complianceStatus==="DUE_SOON"?"badge-warn":"badge-fail"}">${o.complianceStatus}</span></td>
      </tr>
    `).join(""),i=e.calibratedTools.map(o=>`
      <tr>
        <td class="mono">${d(o.toolId)}</td>
        <td>${d(o.instrumentName)}</td>
        <td class="mono">${d(o.nistCertificateId)}</td>
        <td class="mono tabular">${o.daysRemaining}d</td>
        <td><span class="badge ${o.status==="VALID"?"badge-pass":o.status==="EXPIRING_SOON"?"badge-warn":"badge-fail"}">${o.status}</span></td>
      </tr>
    `).join(""),n=e.serializedParts.map(o=>`
      <tr>
        <td class="mono">${d(o.partNumber)}</td>
        <td class="mono">${d(o.serialNumber)}</td>
        <td>${d(o.description)}</td>
        <td class="mono">${d(o.form8130TagId)}</td>
        <td><span class="badge ${o.form8130Verified&&!o.supMismatch?"badge-pass":"badge-fail"}">${o.form8130Verified&&!o.supMismatch?"8130-3 OK":"SUP HOLD"}</span></td>
      </tr>
    `).join("");return`
    <section class="workspace-section">
      <div class="grid-2">${a}</div>

      <div class="grid-asymmetric">
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${w("clipboard")} Airworthiness Directives &amp; NIST Tooling</h3>
              <p class="panel-sub">${d(e.aircraftType)} (${d(e.msn)}) \xB7 ${d(e.hangarBay)} \xB7 ${d(e.stationCode)}</p>
            </div>
            <span class="mono badge badge-neutral">${d(e.checkType)}</span>
          </div>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead>
                <tr><th>AD / SB</th><th>Task Description</th><th>Margin</th><th>Status</th></tr>
              </thead>
              <tbody>${l}</tbody>
            </table>
          </div>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead>
                <tr><th>Tool ID</th><th>Calibrated Instrument</th><th>NIST Cert</th><th>Margin</th><th>Status</th></tr>
              </thead>
              <tbody>${i}</tbody>
            </table>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Part Number</th><th>Serial</th><th>Rotable Component</th><th>8130-3 / Form 1</th><th>Traceability</th></tr>
              </thead>
              <tbody>${n}</tbody>
            </table>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${w("wrench")} Non-Destructive What-If Compliance</h3>
              <p class="panel-sub">Test Part 145 remediations before releasing ${d(e.tailNumber)}</p>
            </div>
          </div>
          ${c}
          <div class="check-grid">
            <label class="check-item">
              <input type="checkbox" id="sim-ad" ${s.whatIfInput.adComplianceCompleted?"checked":""} />
              <span>Mark overdue AD/SB task cards accomplished</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-tools" ${s.whatIfInput.recalibrateExpiredTools?"checked":""} />
              <span>Swap / recalibrate expired NIST torque &amp; NDT tools</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-parts" ${s.whatIfInput.resolveSupTraceability?"checked":""} />
              <span>Attach verified FAA 8130-3 tag &amp; clear SUP flag</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-spare" ${s.whatIfInput.rerouteEtopsSpareTail?"checked":""} />
              <span>Assign ETOPS spare tail &amp; compress AOG hold</span>
            </label>
            <label class="check-item">
              <input type="checkbox" id="sim-ia" ${s.whatIfInput.addIndependentIaSignoff?"checked":""} />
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
  `}function Se(e,t){let a=F(e,t,s.fleetDepth),r=a.nodes.find(l=>l.id===s.selectedNodeId)??a.nodes[2]??a.nodes[0],c=e.fleetDependents.map(l=>`
      <tr>
        <td class="mono">${d(l.routeLabel)}</td>
        <td><span class="badge ${l.criticality==="ETOPS_CRITICAL"?"badge-fail":l.criticality==="TRUNK_LINE"?"badge-warn":"badge-pass"}">${l.criticality}</span></td>
        <td class="mono tabular">${l.dailyPassengers} pax/day</td>
        <td>${d(l.teamName)}</td>
        <td class="mono">${d(l.teamGraphNodeId)}</td>
      </tr>
    `).join("");return`
    <section class="workspace-section">
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${w("network")} Teamwork Graph Fleet &amp; Tail-Dependency Topology</h3>
            <p class="panel-sub">Root node <span class="mono">${d(e.tailGraphNodeId)}</span> \xB7 ${a.etopsCriticalCount} ETOPS critical \xB7 ${a.totalDailyPassengers} daily pax exposed</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn ${s.fleetDepth===1?"btn-primary":""}" id="btn-depth-1">Depth 1</button>
            <button type="button" class="btn ${s.fleetDepth===2?"btn-primary":""}" id="btn-depth-2">Depth 2</button>
          </div>
        </div>
        <div class="graph-stage">${xe(e,t)}</div>
        <div class="node-detail-bar">
          <div>
            <strong>${d(r.label)}</strong>
            <span class="mono" style="margin-left:8px;color:var(--ink-secondary);">${d(r.id)}</span>
          </div>
          <div class="mono" style="color:var(--ink-secondary);">${d(r.meta)}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${w("plane")} Downstream Fleet Rotations &amp; Hangar Specialist Teams</h3>
            <p class="panel-sub">Cross-hangar coordination across ${d(a.affectedTeams.join(", "))}</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Route / Rotable Pool</th><th>Criticality</th><th>Exposure</th><th>Specialist Team</th><th>Teamwork Graph URN</th></tr>
            </thead>
            <tbody>${c}</tbody>
          </table>
        </div>
      </div>
    </section>
  `}function Pe(e,t,a){let r=s.tamperDrillActive&&s.tamperedLedger?s.tamperedLedger:a,c=A(r),l=[{id:e.iaInspector.accountId,label:`${e.iaInspector.displayName} (${e.iaInspector.certificateNumber} \xB7 Independent IA)`},{id:e.leadEngineer.accountId,label:`${e.leadEngineer.displayName} (${e.leadEngineer.certificateNumber} \xB7 Certifying Engineer)`},{id:e.author.accountId,label:`${e.author.displayName} (${e.author.certificateNumber} \xB7 Work-Package Author)`}],i=r.map(o=>`
      <tr>
        <td class="mono tabular">#${o.seq}</td>
        <td class="mono">${d(o.controlAction)}</td>
        <td>${d(o.actorName)}<div class="mono" style="color:var(--ink-muted);">${d(o.actorRole)}</div></td>
        <td>${d(o.rationale)}</td>
        <td class="mono">${d(o.hash.slice(0,16))}\u2026</td>
      </tr>
    `).join(""),n=s.mcpResult?`
      <div class="feedback-banner ${s.mcpResult.ok?"ok":"err"}" style="margin-bottom:12px;">
        ${d(s.mcpResult.summary)}
      </div>
      <ul class="trace-list" style="margin-bottom:12px;">
        ${s.mcpResult.reasoningTrace.map(o=>`<li class="trace-item mono">${d(o)}</li>`).join("")}
      </ul>
      <div class="mono" style="font-size:11px;color:var(--ink-secondary);">
        Citations: Jira [${d(s.mcpResult.citations.jiraKeys.join(", "))}] \xB7 Confluence [${d(s.mcpResult.citations.confluenceIds.join(", "))}] \xB7 Graph [${d(s.mcpResult.citations.teamworkGraphNodes.slice(0,3).join(", "))}]
      </div>
    `:'<p class="panel-sub">Invoke any of the 4 Forge Rovo MCP tools to inspect grounded reasoning traces and Teamwork Graph citations.</p>';return`
    <section class="workspace-section">
      <div class="grid-2">
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${w("terminal")} Rovo Agent &amp; MCP Tool Console</h3>
              <p class="panel-sub">Agent: <span class="mono">aerocert-airworthiness-copilot</span> \xB7 Skill: <span class="mono">aerocert-mro-skill</span></p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <select class="select-input" id="mcp-tool-select" aria-label="Select Rovo MCP tool">
              <option value="evaluate-mro-workpackage" ${s.mcpTool==="evaluate-mro-workpackage"?"selected":""}>evaluate-mro-workpackage</option>
              <option value="simulate-ad-compliance" ${s.mcpTool==="simulate-ad-compliance"?"selected":""}>simulate-ad-compliance</option>
              <option value="inspect-fleet-impact" ${s.mcpTool==="inspect-fleet-impact"?"selected":""}>inspect-fleet-impact</option>
              <option value="dispatch-rts-signoff" ${s.mcpTool==="dispatch-rts-signoff"?"selected":""}>dispatch-rts-signoff</option>
            </select>
            <button type="button" class="btn btn-primary" id="btn-run-mcp">Run MCP tool</button>
          </div>
          ${n}
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">${w("lock")} RII Dual-Inspector RTS Dispatch</h3>
              <p class="panel-sub">Part 145 separation-of-duties blocks work-package author from solo RTS release</p>
            </div>
            <span class="badge ${de(t.verdict)}">${d(V(t.verdict))}</span>
          </div>
          ${s.controlFeedback?`<div class="feedback-banner ${s.controlFeedback.ok?"ok":"err"}" style="margin-bottom:12px;">${d(s.controlFeedback.text)}</div>`:""}
          <div class="form-stack">
            <div class="form-row">
              <label class="field-label" for="ctrl-action">Airworthiness control command</label>
              <select class="select-input" id="ctrl-action">
                <option value="ground_aircraft_hold" ${s.controlAction==="ground_aircraft_hold"?"selected":""}>ground_aircraft_hold</option>
                <option value="quarantine_uncalibrated_tool" ${s.controlAction==="quarantine_uncalibrated_tool"?"selected":""}>quarantine_uncalibrated_tool</option>
                <option value="sign_rts_release" ${s.controlAction==="sign_rts_release"?"selected":""}>sign_rts_release</option>
              </select>
            </div>
            <div class="form-row">
              <label class="field-label" for="ctrl-actor">Certifying inspector / engineer</label>
              <select class="select-input" id="ctrl-actor">
                ${l.map(o=>`<option value="${d(o.id)}" ${s.actorId===o.id?"selected":""}>${d(o.label)}</option>`).join("")}
              </select>
            </div>
            <div class="form-row">
              <label class="field-label" for="ctrl-rationale">Inspection rationale</label>
              <textarea class="textarea-input" id="ctrl-rationale">${d(s.rationale)}</textarea>
            </div>
            <label class="check-item">
              <input type="checkbox" id="ctrl-jira-comment" ${s.postJiraComment?"checked":""} />
              <span>Post Jira ADF v1 airworthiness summary comment on ${d(e.jiraIssueKey)}</span>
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
            <h3 class="panel-title">${w("file")} FIPS 180-4 SHA-256 Return-to-Service Ledger</h3>
            <p class="panel-sub">${d(c.reason)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge ${c.valid?"badge-pass":"badge-fail"}">${c.valid?"CHAIN VERIFIED":"TAMPER DETECTED"}</span>
            <button type="button" class="btn ${s.tamperDrillActive?"btn-primary":"btn-danger"}" id="btn-tamper-drill">
              ${w("rotate")} ${s.tamperDrillActive?"Restore valid chain":"Run tamper drill"}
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
              ${i||'<tr><td colspan="5" style="color:var(--ink-muted);">No RTS ledger entries recorded yet for this work-package.</td></tr>'}
            </tbody>
          </table>
        </div>
        ${s.exportFormat?`<div style="margin-top:16px;"><div class="field-label" style="margin-bottom:6px;">${s.exportFormat==="adf"?"Jira ADF v1 JSON payload":"Markdown Airworthiness Brief"}</div><pre class="code-block">${d(s.exportText)}</pre></div>`:""}
      </div>
    </section>
  `}function x(){let e=document.getElementById("app");if(!e||!s.workspace)return;let{wp:t,evaluation:a,ledger:r}=ve(),c=A(r),l=a.gates.map(n=>`<span class="gate-seg ${ce(n.status)}" title="${d(n.title)}: ${n.status}"></span>`).join(""),i=s.activeTab==="gates"?Ue(t,a):s.activeTab==="fleet"?Se(t,a):Pe(t,a,r);e.innerHTML=`
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-group">
          <div class="brand-mark">${w("plane")}</div>
          <div>
            <div class="brand-title-row">
              <h1 class="brand-title">AeroCert Forge</h1>
              <span class="mode-pill">${s.workspace.mode==="forge-live"?"Forge Live":"Standalone Preview"}</span>
            </div>
            <p class="brand-sub">Part 145 Airworthiness Gate \xB7 AD/SB Lock, NIST Tooling, 8130-3 &amp; RII RTS Ledger</p>
          </div>
        </div>

        <div class="topbar-controls">
          <div class="wp-select-wrap">
            <label class="field-label" for="wp-selector">Active MRO work-package</label>
            <select class="select-input" id="wp-selector">
              ${s.workspace.workPackages.map(n=>{let o=s.workspace.evaluations[n.workPackageId];return`<option value="${d(n.workPackageId)}" ${n.workPackageId===t.workPackageId?"selected":""}>${d(n.workPackageId)} \xB7 ${d(n.tailNumber)} (${d(n.jiraIssueKey)}) \u2014 ${o.readinessScore}/100</option>`}).join("")}
            </select>
          </div>
          <div>
            <div class="field-label">Gate strip</div>
            <div class="gate-strip" aria-label="4-gate status strip">${l}</div>
          </div>
        </div>
      </header>

      <section class="summary-strip" aria-label="Airworthiness summary metrics">
        <div class="metric-card">
          <p class="metric-label">Airworthiness readiness</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${a.readinessScore}/100</span>
            <span class="badge ${de(a.verdict)}">${d(V(a.verdict))}</span>
          </div>
          <p class="metric-note mono">${d(t.tailNumber)} \xB7 ${d(t.jiraIssueKey)} \xB7 ${d(t.stationCode)}</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">AD / Tooling &amp; 8130-3 status</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${a.overdueAdCount+a.expiredToolCount+a.supMismatchCount}</span>
            <span class="badge ${a.overdueAdCount+a.expiredToolCount+a.supMismatchCount===0?"badge-pass":"badge-fail"}">${a.overdueAdCount} AD \xB7 ${a.expiredToolCount} Tool \xB7 ${a.supMismatchCount} SUP</span>
          </div>
          <p class="metric-note">Hard compliance blockers on work-package</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">Teamwork Graph fleet impact</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${a.fleetImpactScore}/100</span>
            <span class="badge ${a.fleetImpactScore>=70?"badge-fail":a.fleetImpactScore>=40?"badge-warn":"badge-pass"}">${t.spareTailAssigned?"Spare tail active":`${t.aogHoldHours}h AOG`}</span>
          </div>
          <p class="metric-note">${t.fleetDependents.reduce((n,o)=>n+o.dailyPassengers,0)} daily passengers across ${t.fleetDependents.length} nodes</p>
        </div>

        <div class="metric-card">
          <p class="metric-label">RII quorum &amp; RTS ledger</p>
          <div class="metric-value-row">
            <span class="metric-value tabular">${a.hasMechanicRii&&a.hasIndependentIaRii?"2/2":a.hasMechanicRii?"1/2":"0/2"}</span>
            <span class="badge ${c.valid?"badge-pass":"badge-fail"}">${r.length} SHA-256 entry</span>
          </div>
          <p class="metric-note">Recommended: <span class="mono">${d(a.recommendedControl)}</span></p>
        </div>
      </section>

      <nav class="tabs-bar" aria-label="AeroCert console views">
        <button type="button" class="tab-btn ${s.activeTab==="gates"?"active":""}" data-tab="gates">
          ${w("shield")} Part 145 Gates &amp; What-If
        </button>
        <button type="button" class="tab-btn ${s.activeTab==="fleet"?"active":""}" data-tab="fleet">
          ${w("network")} Fleet Impact (Teamwork Graph)
        </button>
        <button type="button" class="tab-btn ${s.activeTab==="rovo"?"active":""}" data-tab="rovo">
          ${w("terminal")} Rovo MCP &amp; RTS Ledger
        </button>
      </nav>

      ${i}
    </div>
  `,Te(t)}function Te(e){let t=document.getElementById("wp-selector");t?.addEventListener("change",()=>{s.selectedWorkPackageId=t.value,s.whatIfResult=null,s.mcpResult=null,s.controlFeedback=null,s.tamperDrillActive=!1,s.tamperedLedger=null,s.selectedNodeId=null,s.exportFormat=null,s.actorId=s.workspace?.workPackages.find(o=>o.workPackageId===t.value)?.iaInspector.accountId??s.actorId,x()}),document.querySelectorAll("[data-tab]").forEach(o=>{o.addEventListener("click",()=>{s.activeTab=o.dataset.tab??"gates",x()})});let a=()=>{s.whatIfInput={adComplianceCompleted:!!document.getElementById("sim-ad")?.checked,recalibrateExpiredTools:!!document.getElementById("sim-tools")?.checked,resolveSupTraceability:!!document.getElementById("sim-parts")?.checked,rerouteEtopsSpareTail:!!document.getElementById("sim-spare")?.checked,addIndependentIaSignoff:!!document.getElementById("sim-ia")?.checked}};["sim-ad","sim-tools","sim-parts","sim-spare","sim-ia"].forEach(o=>{document.getElementById(o)?.addEventListener("change",a)}),document.getElementById("btn-run-whatif")?.addEventListener("click",async()=>{a(),s.whatIfResult=await ne(e.workPackageId,s.whatIfInput),x()}),document.getElementById("btn-reset-whatif")?.addEventListener("click",()=>{s.whatIfInput={adComplianceCompleted:!1,recalibrateExpiredTools:!1,resolveSupTraceability:!1,rerouteEtopsSpareTail:!1,addIndependentIaSignoff:!1},s.whatIfResult=null,x()}),document.getElementById("btn-depth-1")?.addEventListener("click",()=>{s.fleetDepth=1,x()}),document.getElementById("btn-depth-2")?.addEventListener("click",()=>{s.fleetDepth=2,x()}),document.querySelectorAll(".graph-node").forEach(o=>{o.addEventListener("click",()=>{s.selectedNodeId=o.dataset.nodeId??null,x()})});let r=document.getElementById("mcp-tool-select");r?.addEventListener("change",()=>{s.mcpTool=r.value}),document.getElementById("btn-run-mcp")?.addEventListener("click",async()=>{let o={workPackageOrIssueKey:e.workPackageId};s.mcpTool==="simulate-ad-compliance"?(o.adComplianceCompleted=!0,o.recalibrateExpiredTools=!0,o.resolveSupTraceability=!0,o.rerouteEtopsSpareTail=!0,o.addIndependentIaSignoff=!0):s.mcpTool==="inspect-fleet-impact"?o.maxDepth=s.fleetDepth:s.mcpTool==="dispatch-rts-signoff"&&(o.controlAction=s.controlAction,o.actorId=s.actorId,o.actorName=s.actorId===e.author.accountId?e.author.displayName:s.actorId===e.leadEngineer.accountId?e.leadEngineer.displayName:e.iaInspector.displayName,o.rationale=s.rationale),s.mcpResult=await se(s.mcpTool,o),s.mcpTool==="dispatch-rts-signoff"&&s.mcpResult.ok&&(s.workspace=await j(e.workPackageId)),x()});let c=document.getElementById("ctrl-action");c?.addEventListener("change",()=>{s.controlAction=c.value});let l=document.getElementById("ctrl-actor");l?.addEventListener("change",()=>{s.actorId=l.value});let i=document.getElementById("ctrl-rationale");i?.addEventListener("input",()=>{s.rationale=i.value});let n=document.getElementById("ctrl-jira-comment");n?.addEventListener("change",()=>{s.postJiraComment=n.checked}),document.getElementById("btn-dispatch-rts")?.addEventListener("click",async()=>{let o=s.actorId===e.author.accountId?e.author:s.actorId===e.leadEngineer.accountId?e.leadEngineer:e.iaInspector,f=await le({workPackageOrIssueKey:e.workPackageId,controlAction:s.controlAction,actorId:o.accountId,actorName:o.displayName,actorRole:`${o.role} \xB7 ${o.certificateNumber}`,rationale:s.rationale,postJiraComment:s.postJiraComment});f.ok?(s.workspace=await j(e.workPackageId),s.controlFeedback={ok:!0,text:`Sealed SHA-256 RTS entry #${f.ledger[f.ledger.length-1].seq} (${s.controlAction}) for ${e.workPackageId}.`}):s.controlFeedback={ok:!1,text:f.error??"Control dispatch rejected."},x()}),document.getElementById("btn-tamper-drill")?.addEventListener("click",()=>{if(s.tamperDrillActive)s.tamperDrillActive=!1,s.tamperedLedger=null;else{let o=s.workspace?.rtsLedgers[e.workPackageId]??[];s.tamperDrillActive=!0,s.tamperedLedger=te(o)}x()}),document.getElementById("btn-export-md")?.addEventListener("click",async()=>{let o=await X(e.workPackageId);s.exportFormat="markdown",s.exportText=o.markdown,x()}),document.getElementById("btn-export-adf")?.addEventListener("click",async()=>{let o=await X(e.workPackageId);s.exportFormat="adf",s.exportText=JSON.stringify(o.adf,null,2),x()})}async function Ne(){s.workspace=await j("WP-2026-441"),x()}Ne();
