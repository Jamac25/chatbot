import { AppState } from "@/lib/types";

export const openingDate = "2026-07-01";

export const seededState: AppState = {
  employees: [
    { id: "e1", name: "Senior Chemistry Technologist", role: "Senior Technologist" },
    { id: "e2", name: "Hematology Technologist", role: "Technologist" },
    { id: "e3", name: "Junior Lab Technician", role: "Technician" },
    { id: "e4", name: "Sample Reception Officer", role: "Reception" },
    { id: "e5", name: "Quality Manager", role: "Quality" },
  ],
  skills: [
    { id: "s1", name: "Chemistry operation", critical: true, domain: "chemistry" },
    { id: "s2", name: "Chemistry QC interpretation", critical: true, domain: "chemistry" },
    { id: "s3", name: "Hematology operation", critical: true, domain: "hematology" },
    { id: "s4", name: "Hematology QC interpretation", critical: true, domain: "hematology" },
    { id: "s5", name: "Sample reception", domain: "general" },
    { id: "s6", name: "Sample rejection", domain: "general" },
    { id: "s7", name: "Critical result communication", critical: true, domain: "general" },
    { id: "s8", name: "Equipment troubleshooting", domain: "general" },
  ],
  employeeSkills: [
    { id: "es1", employeeId: "e1", skillId: "s1", level: 4, approved: true, sopInUse: true, sopTrained: true },
    { id: "es2", employeeId: "e1", skillId: "s2", level: 3, approved: true, sopInUse: true, sopTrained: true },
    { id: "es3", employeeId: "e2", skillId: "s3", level: 4, approved: true, sopInUse: true, sopTrained: true },
    { id: "es4", employeeId: "e2", skillId: "s4", level: 2, approved: false, sopInUse: true, sopTrained: false },
    { id: "es5", employeeId: "e3", skillId: "s1", level: 2, approved: false, sopInUse: true, sopTrained: true },
    { id: "es6", employeeId: "e4", skillId: "s5", level: 4, approved: true, sopInUse: true, sopTrained: true },
    { id: "es7", employeeId: "e5", skillId: "s7", level: 4, approved: true, sopInUse: true, sopTrained: true },
  ],
  trainings: [
    { id: "t1", title: "CBC SOP training", sopId: "sop1", dueDate: "2026-05-01", completed: true },
    { id: "t2", title: "Electrolytes SOP training", sopId: "sop2", dueDate: "2026-05-01", completed: false },
  ],
  shifts: [
    {
      id: "sh1",
      name: "Night Shift A",
      date: "2026-06-20",
      isNight: true,
      emergencyCoverageRequired: true,
      qcDomain: "chemistry",
      assignedEmployeeIds: ["e2", "e3", "e4"],
    },
  ],
  shiftRequirements: [
    { id: "sr1", shiftId: "sh1", skillId: "s1", minApprovedCount: 1 },
    { id: "sr2", shiftId: "sh1", skillId: "s7", minApprovedCount: 1 },
  ],
  tests: [
    { id: "test1", name: "CBC", critical: true, emergencyValidated: true, equipmentIds: ["eq2"], sopId: "sop1", trainingId: "t1", competencySkillId: "s3" },
    { id: "test2", name: "Electrolytes", critical: true, emergencyValidated: false, equipmentIds: ["eq1"], sopId: "sop2", trainingId: "t2", competencySkillId: "s1" },
    { id: "test3", name: "Liver function tests", critical: false, emergencyValidated: true, equipmentIds: ["eq1"], sopId: "sop3", trainingId: "t3", competencySkillId: "s1" },
    { id: "test4", name: "Creatinine", critical: true, emergencyValidated: true, equipmentIds: ["eq1"], sopId: "sop4", trainingId: "t4", competencySkillId: "s1" },
    { id: "test5", name: "Troponin", critical: true, emergencyValidated: false, equipmentIds: ["eq1"], sopId: "sop5", trainingId: "t5", competencySkillId: "s1" },
    { id: "test6", name: "Urinalysis", critical: false, emergencyValidated: true, equipmentIds: ["eq3"], sopId: "sop6", trainingId: "t6", competencySkillId: "s5" },
  ],
  equipment: [
    { id: "eq1", name: "Chemistry Analyzer", status: "up" },
    { id: "eq2", name: "Hematology Analyzer", status: "up" },
    { id: "eq3", name: "Centrifuge", status: "down" },
  ],
  sops: [
    { id: "sop1", title: "CBC SOP", approved: true, inUse: true },
    { id: "sop2", title: "Electrolytes SOP", approved: true, inUse: true },
    { id: "sop3", title: "LFT SOP", approved: true, inUse: true },
    { id: "sop4", title: "Creatinine SOP", approved: true, inUse: true },
    { id: "sop5", title: "Troponin SOP", approved: true, inUse: true },
    { id: "sop6", title: "Urinalysis SOP", approved: true, inUse: true },
  ],
  risks: [
    { id: "r1", title: "Single point failure in chemistry QC", severity: "high", status: "open", linkedSkillId: "s2" },
    { id: "r2", title: "Night shift lacks senior escalation", severity: "critical", status: "open" },
    { id: "r3", title: "SOP training incomplete", severity: "high", status: "open" },
  ],
  incidents: [],
  roadmap: [
    { id: "rm1", level: "Build core staffing", dueDate: "2026-05-15", complete: false },
    { id: "rm2", level: "Validate emergency test menu", dueDate: "2026-06-01", complete: false },
    { id: "rm3", level: "Go-live readiness review", dueDate: "2026-06-25", complete: false },
  ],
};
