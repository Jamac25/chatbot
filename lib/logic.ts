import { AppState, Incident, OpeningDecision, Risk, Shift } from "@/lib/types";

export interface ShiftIssue {
  shiftId: string;
  issues: string[];
}

export interface ReadinessSummary {
  decision: OpeningDecision;
  blockers: string[];
  warnings: string[];
  unsafeShiftCount: number;
  blockedTestCount: number;
  openHighRiskCount: number;
}

export function canWorkIndependently(level: number, approved: boolean): boolean {
  return level >= 3 && approved;
}

export function competencyApprovalBlocked(sopTrained: boolean, sopInUse: boolean): boolean {
  return !sopTrained || !sopInUse;
}

export function validateShift(state: AppState, shift: Shift): ShiftIssue {
  const issues: string[] = [];
  const assignedSkills = state.employeeSkills.filter((s) => shift.assignedEmployeeIds.includes(s.employeeId));

  for (const requirement of state.shiftRequirements.filter((r) => r.shiftId === shift.id)) {
    const approvedCount = assignedSkills.filter(
      (s) => s.skillId === requirement.skillId && canWorkIndependently(s.level, s.approved),
    ).length;
    if (approvedCount < requirement.minApprovedCount) {
      const skillName = state.skills.find((s) => s.id === requirement.skillId)?.name ?? requirement.skillId;
      issues.push(`Missing approved coverage for ${skillName}`);
    }
  }

  if (shift.emergencyCoverageRequired) {
    const hasCriticalResultCoverage = assignedSkills.some((s) => s.skillId === "s7" && canWorkIndependently(s.level, s.approved));
    if (!hasCriticalResultCoverage) issues.push("No emergency critical-result communication coverage");
  }

  const qcSkill = shift.qcDomain === "chemistry" ? "s2" : "s4";
  const hasQcCoverage = assignedSkills.some((s) => s.skillId === qcSkill && canWorkIndependently(s.level, s.approved));
  if (!hasQcCoverage) {
    issues.push(`No QC competency for ${shift.qcDomain}`);
  }

  if (shift.isNight) {
    const hasSenior = shift.assignedEmployeeIds.some((id) => state.employees.find((e) => e.id === id)?.role.includes("Senior"));
    if (!hasSenior) issues.push("Unsafe night shift: no senior escalation");
  }

  return { shiftId: shift.id, issues };
}

function collectDerivedRisks(state: AppState): Risk[] {
  const derived: Risk[] = [];
  for (const skill of state.skills.filter((s) => s.critical)) {
    const approved = state.employeeSkills.filter((es) => es.skillId === skill.id && canWorkIndependently(es.level, es.approved));
    if (approved.length === 1) {
      derived.push({
        id: `derived-spf-${skill.id}`,
        title: `Single point failure: ${skill.name}`,
        severity: "high",
        status: "open",
        linkedSkillId: skill.id,
      });
    }
  }
  return derived;
}

export function getReadinessSummary(state: AppState): ReadinessSummary {
  const blockers: string[] = [];
  const warnings: string[] = [];

  const shiftIssues = state.shifts.map((s) => validateShift(state, s));
  shiftIssues.forEach((si) => {
    si.issues.forEach((issue) => {
      if (issue.includes("Unsafe night shift")) blockers.push(`${state.shifts.find((s) => s.id === si.shiftId)?.name}: ${issue}`);
      else warnings.push(`${state.shifts.find((s) => s.id === si.shiftId)?.name}: ${issue}`);
    });
  });

  for (const test of state.tests) {
    const approvedStaff = state.employeeSkills.some(
      (es) => es.skillId === test.competencySkillId && canWorkIndependently(es.level, es.approved),
    );
    if (test.critical && !approvedStaff) blockers.push(`Critical test without competent staff: ${test.name}`);

    if (!test.emergencyValidated && test.critical) blockers.push(`Emergency test not validated: ${test.name}`);

    const downEquip = test.equipmentIds
      .map((id) => state.equipment.find((e) => e.id === id))
      .find((equip) => equip?.status === "down");
    if (downEquip) {
      const hasBackup = downEquip.backupEquipmentId
        ? state.equipment.find((e) => e.id === downEquip.backupEquipmentId && e.status === "up")
        : undefined;
      if (test.critical && !hasBackup) blockers.push(`Critical equipment down without backup: ${downEquip.name}`);
      else warnings.push(`Equipment down impacts ${test.name}: ${downEquip.name}`);
    }

    const sop = state.sops.find((s) => s.id === test.sopId);
    const training = state.trainings.find((t) => t.id === test.trainingId);
    if (sop?.approved && !training?.completed) blockers.push(`SOP approved but staff not trained: ${sop.title}`);
  }

  const hasChemQc = state.employeeSkills.some((es) => es.skillId === "s2" && canWorkIndependently(es.level, es.approved));
  if (!hasChemQc) blockers.push("No QC competency for chemistry");
  const hasHemaQc = state.employeeSkills.some((es) => es.skillId === "s4" && canWorkIndependently(es.level, es.approved));
  if (!hasHemaQc) blockers.push("No QC competency for hematology");

  for (const es of state.employeeSkills) {
    if (es.approved && competencyApprovalBlocked(es.sopTrained, es.sopInUse)) {
      blockers.push("Competency approval invalid due to SOP training or SOP in-use gap");
      break;
    }
  }

  const openHighRisks = [...state.risks, ...collectDerivedRisks(state)].filter(
    (r) => r.status === "open" && (r.severity === "high" || r.severity === "critical"),
  );

  const overdueTraining = state.trainings.filter((t) => !t.completed && t.dueDate < "2026-04-24");
  if (overdueTraining.length > 0) warnings.push(`Overdue trainings: ${overdueTraining.length}`);

  let decision: OpeningDecision = "READY";
  if (blockers.length > 0) decision = "NOT SAFE TO OPEN";
  else if (warnings.length > 0 || openHighRisks.length > 0) decision = "RESTRICTED OPENING";

  return {
    decision,
    blockers,
    warnings,
    unsafeShiftCount: shiftIssues.filter((s) => s.issues.length > 0).length,
    blockedTestCount: blockers.filter((b) => b.includes("test") || b.includes("SOP") || b.includes("equipment")).length,
    openHighRiskCount: openHighRisks.length,
  };
}

export function addTestWithDependencies(state: AppState, testName: string, critical: boolean): AppState {
  const id = `test-${crypto.randomUUID().slice(0, 8)}`;
  const sopId = `sop-${crypto.randomUUID().slice(0, 8)}`;
  const trainingId = `tr-${crypto.randomUUID().slice(0, 8)}`;
  const skillId = `skill-${crypto.randomUUID().slice(0, 8)}`;
  const riskId = `risk-${crypto.randomUUID().slice(0, 8)}`;

  return {
    ...state,
    skills: [...state.skills, { id: skillId, name: `${testName} competency`, critical, domain: "general" }],
    tests: [
      ...state.tests,
      {
        id,
        name: testName,
        critical,
        emergencyValidated: false,
        equipmentIds: [],
        sopId,
        trainingId,
        competencySkillId: skillId,
      },
    ],
    sops: [...state.sops, { id: sopId, title: `${testName} SOP`, approved: false, inUse: false }],
    trainings: [
      ...state.trainings,
      { id: trainingId, title: `${testName} training`, sopId, dueDate: "2026-06-15", completed: false },
    ],
    risks: [
      ...state.risks,
      { id: riskId, title: `${testName} launch risk`, severity: critical ? "critical" : "medium", status: "open", linkedSkillId: skillId },
    ],
  };
}

export function createIncident(state: AppState, incident: Omit<Incident, "retrainingTaskCreated" | "reassessmentRequired">): AppState {
  return {
    ...state,
    incidents: [...state.incidents, { ...incident, retrainingTaskCreated: true, reassessmentRequired: true }],
    trainings: [
      ...state.trainings,
      {
        id: `incident-tr-${crypto.randomUUID().slice(0, 8)}`,
        title: `Retraining from incident: ${incident.title}`,
        sopId: state.sops[0]?.id ?? "",
        dueDate: "2026-06-20",
        completed: false,
      },
    ],
  };
}

export function leadershipReport(state: AppState): string {
  const summary = getReadinessSummary(state);
  const lines = [
    `LabOS Director Leadership Report`,
    `Opening date target: 2026-07-01`,
    `Opening decision: ${summary.decision}`,
    `Unsafe shifts: ${summary.unsafeShiftCount}`,
    `Blocked tests: ${summary.blockedTestCount}`,
    `Open high risks: ${summary.openHighRiskCount}`,
    "",
    "Hard blockers:",
    ...summary.blockers.map((b) => `- ${b}`),
    "",
    "Warnings:",
    ...summary.warnings.map((w) => `- ${w}`),
  ];
  return lines.join("\n");
}
