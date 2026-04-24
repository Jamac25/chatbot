export type OpeningDecision = "READY" | "RESTRICTED OPENING" | "NOT SAFE TO OPEN";

export interface Employee {
  id: string;
  name: string;
  role: string;
}

export interface Skill {
  id: string;
  name: string;
  critical?: boolean;
  domain?: "chemistry" | "hematology" | "general";
}

export interface EmployeeSkill {
  id: string;
  employeeId: string;
  skillId: string;
  level: number;
  approved: boolean;
  sopInUse: boolean;
  sopTrained: boolean;
}

export interface Training {
  id: string;
  title: string;
  sopId: string;
  dueDate: string;
  completed: boolean;
}

export interface ShiftRequirement {
  id: string;
  shiftId: string;
  skillId: string;
  minApprovedCount: number;
}

export interface Shift {
  id: string;
  name: string;
  date: string;
  isNight: boolean;
  emergencyCoverageRequired: boolean;
  qcDomain: "chemistry" | "hematology";
  assignedEmployeeIds: string[];
}

export interface LabTest {
  id: string;
  name: string;
  critical: boolean;
  emergencyValidated: boolean;
  equipmentIds: string[];
  sopId: string;
  trainingId: string;
  competencySkillId: string;
}

export interface Equipment {
  id: string;
  name: string;
  status: "up" | "down";
  backupEquipmentId?: string;
}

export interface SOP {
  id: string;
  title: string;
  approved: boolean;
  inUse: boolean;
}

export interface Risk {
  id: string;
  title: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "mitigated";
  linkedSkillId?: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: "minor" | "major";
  employeeId?: string;
  retrainingTaskCreated: boolean;
  reassessmentRequired: boolean;
}

export interface RoadmapLevel {
  id: string;
  level: string;
  dueDate: string;
  complete: boolean;
}

export interface AppState {
  employees: Employee[];
  skills: Skill[];
  employeeSkills: EmployeeSkill[];
  trainings: Training[];
  shifts: Shift[];
  shiftRequirements: ShiftRequirement[];
  tests: LabTest[];
  equipment: Equipment[];
  sops: SOP[];
  risks: Risk[];
  incidents: Incident[];
  roadmap: RoadmapLevel[];
}
