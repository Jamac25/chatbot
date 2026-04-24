"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getReadinessSummary, addTestWithDependencies, leadershipReport, createIncident } from "@/lib/logic";
import { openingDate, seededState } from "@/lib/seed";
import { AppState, Risk, Shift } from "@/lib/types";

const modules = [
  "Dashboard",
  "Roadmap",
  "Staff",
  "Competency Matrix",
  "Shifts",
  "Tests & Equipment",
  "SOP & Training",
  "Risks",
  "Incidents",
  "Leadership Report",
] as const;

export function LabOSDirectorApp() {
  const [state, setState] = useState<AppState>(seededState);
  const [active, setActive] = useState<(typeof modules)[number]>("Dashboard");
  const [report, setReport] = useState<string>(leadershipReport(seededState));

  const summary = useMemo(() => getReadinessSummary(state), [state]);

  function addEmployee(formData: FormData) {
    const name = String(formData.get("name") || "");
    const role = String(formData.get("role") || "");
    if (!name || !role) return;
    setState((prev) => ({ ...prev, employees: [...prev.employees, { id: crypto.randomUUID(), name, role }] }));
  }

  function addRisk(formData: FormData) {
    const title = String(formData.get("title") || "");
    const severity = String(formData.get("severity") || "medium") as Risk["severity"];
    if (!title) return;
    setState((prev) => ({ ...prev, risks: [...prev.risks, { id: crypto.randomUUID(), title, severity, status: "open" }] }));
  }

  function addShift(formData: FormData) {
    const name = String(formData.get("name") || "");
    const date = String(formData.get("date") || "");
    const isNight = formData.get("isNight") === "on";
    if (!name || !date) return;
    const shift: Shift = {
      id: crypto.randomUUID(),
      name,
      date,
      isNight,
      emergencyCoverageRequired: true,
      qcDomain: "chemistry",
      assignedEmployeeIds: state.employees.slice(0, 2).map((e) => e.id),
    };
    setState((prev) => ({ ...prev, shifts: [...prev.shifts, shift] }));
  }

  function addTest(formData: FormData) {
    const name = String(formData.get("name") || "");
    const critical = formData.get("critical") === "on";
    if (!name) return;
    setState((prev) => addTestWithDependencies(prev, name, critical));
  }

  function addIncident(formData: FormData) {
    const title = String(formData.get("title") || "");
    const severity = String(formData.get("severity") || "minor") as "minor" | "major";
    if (!title) return;
    setState((prev) => createIncident(prev, { id: crypto.randomUUID(), title, severity }));
  }

  function refreshReport() {
    setReport(leadershipReport(state));
    setActive("Leadership Report");
  }

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-3">
          <CardHeader>
            <CardTitle>LabOS Director</CardTitle>
            <p className="text-sm text-slate-600">Opening target: {openingDate}</p>
          </CardHeader>
          <CardContent className="space-y-2">
            {modules.map((module) => (
              <Button key={module} variant={active === module ? "default" : "outline"} className="w-full" onClick={() => setActive(module)}>
                {module}
              </Button>
            ))}
          </CardContent>
        </Card>

        <div className="col-span-12 space-y-4 lg:col-span-9">
          <Card>
            <CardHeader>
              <CardTitle>Opening Decision</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Badge className="text-sm">{summary.decision}</Badge>
              <p className="text-sm">Hard blockers: {summary.blockers.length}</p>
              <ul className="list-disc pl-6 text-sm text-red-700">
                {summary.blockers.slice(0, 6).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {active === "Dashboard" && (
            <Card>
              <CardHeader>
                <CardTitle>Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                <Metric label="Unsafe shifts" value={summary.unsafeShiftCount} />
                <Metric label="Blocked tests" value={summary.blockedTestCount} />
                <Metric label="Open high risks" value={summary.openHighRiskCount} />
                <Metric label="Incidents" value={state.incidents.length} />
                <Button onClick={refreshReport}>Generate leadership report</Button>
              </CardContent>
            </Card>
          )}

          {active === "Staff" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Staff</CardTitle>
                <ModalForm title="Add employee" onSubmit={addEmployee}>
                  <Input name="name" placeholder="Name" required />
                  <Input name="role" placeholder="Role" required />
                </ModalForm>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {state.employees.map((e) => (
                    <li key={e.id} className="rounded border p-2">{e.name} — {e.role}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {active === "Shifts" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Shifts</CardTitle>
                <ModalForm title="Add shift" onSubmit={addShift}>
                  <Input name="name" placeholder="Shift name" required />
                  <Input name="date" type="date" required />
                  <label className="text-sm"><input type="checkbox" name="isNight" className="mr-2" />Night shift</label>
                </ModalForm>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {state.shifts.map((s) => (
                  <div key={s.id} className="rounded border p-2">
                    {s.name} ({s.date}) {s.isNight ? "🌙" : "☀️"}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {active === "Tests & Equipment" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Tests & Equipment</CardTitle>
                <ModalForm title="Add test" onSubmit={addTest}>
                  <Input name="name" placeholder="Test name" required />
                  <label className="text-sm"><input type="checkbox" name="critical" className="mr-2" />Critical test</label>
                </ModalForm>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {state.tests.map((t) => (
                  <div key={t.id} className="rounded border p-2">
                    <div className="font-medium">{t.name}</div>
                    <div>Emergency validated: {t.emergencyValidated ? "Yes" : "No"}</div>
                  </div>
                ))}
                <div>
                  {state.equipment.map((e) => (
                    <Badge key={e.id} className={e.status === "down" ? "mr-2 bg-red-200 text-red-900" : "mr-2"}>
                      {e.name}: {e.status}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {active === "Risks" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Risks</CardTitle>
                <ModalForm title="Add risk" onSubmit={addRisk}>
                  <Input name="title" placeholder="Risk title" required />
                  <Input name="severity" placeholder="low/medium/high/critical" required />
                </ModalForm>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {state.risks.map((r) => (
                  <div key={r.id} className="rounded border p-2">{r.title} — {r.severity}</div>
                ))}
              </CardContent>
            </Card>
          )}

          {active === "Incidents" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Incidents</CardTitle>
                <ModalForm title="Log incident" onSubmit={addIncident}>
                  <Input name="title" placeholder="Incident" required />
                  <Input name="severity" placeholder="minor/major" required />
                </ModalForm>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {state.incidents.map((i) => (
                  <div key={i.id} className="rounded border p-2">
                    {i.title} — retraining: {i.retrainingTaskCreated ? "Yes" : "No"}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {active === "Leadership Report" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Leadership Report</CardTitle>
                <Button onClick={refreshReport}>Refresh from current state</Button>
              </CardHeader>
              <CardContent>
                <Textarea value={report} readOnly className="min-h-[280px]" />
              </CardContent>
            </Card>
          )}

          {!(["Dashboard", "Staff", "Shifts", "Tests & Equipment", "Risks", "Incidents", "Leadership Report"] as string[]).includes(active) && (
            <Card>
              <CardHeader>
                <CardTitle>{active}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">This module contributes to readiness through shared real-time state.</CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border bg-slate-50 p-3">
      <div className="text-xs text-slate-600">{label}</div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}

function ModalForm({ title, onSubmit, children }: { title: string; onSubmit: (fd: FormData) => void; children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">{title}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          action={(fd) => {
            onSubmit(fd);
          }}
        >
          {children}
          <Button type="submit">Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
