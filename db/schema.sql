create table employee (
  id uuid primary key,
  name text not null,
  role text not null,
  created_at timestamptz default now()
);

create table skill (
  id uuid primary key,
  name text not null,
  critical boolean default false,
  domain text not null check (domain in ('chemistry', 'hematology', 'general'))
);

create table employee_skill (
  id uuid primary key,
  employee_id uuid references employee(id) on delete cascade,
  skill_id uuid references skill(id) on delete cascade,
  level int not null check (level between 0 and 5),
  approved boolean default false,
  sop_in_use boolean default false,
  sop_trained boolean default false
);

create table sop (
  id uuid primary key,
  title text not null,
  approved boolean default false,
  in_use boolean default false
);

create table training (
  id uuid primary key,
  title text not null,
  sop_id uuid references sop(id) on delete set null,
  due_date date not null,
  completed boolean default false
);

create table equipment (
  id uuid primary key,
  name text not null,
  status text not null check (status in ('up', 'down')),
  backup_equipment_id uuid references equipment(id)
);

create table test (
  id uuid primary key,
  name text not null,
  critical boolean default false,
  emergency_validated boolean default false,
  sop_id uuid references sop(id),
  training_id uuid references training(id),
  competency_skill_id uuid references skill(id)
);

create table test_equipment (
  test_id uuid references test(id) on delete cascade,
  equipment_id uuid references equipment(id) on delete cascade,
  primary key (test_id, equipment_id)
);

create table shift (
  id uuid primary key,
  name text not null,
  shift_date date not null,
  is_night boolean default false,
  emergency_coverage_required boolean default true,
  qc_domain text not null check (qc_domain in ('chemistry', 'hematology'))
);

create table shift_assignment (
  shift_id uuid references shift(id) on delete cascade,
  employee_id uuid references employee(id) on delete cascade,
  primary key (shift_id, employee_id)
);

create table shift_requirement (
  id uuid primary key,
  shift_id uuid references shift(id) on delete cascade,
  skill_id uuid references skill(id),
  min_approved_count int not null default 1
);

create table risk (
  id uuid primary key,
  title text not null,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null check (status in ('open', 'mitigated')),
  linked_skill_id uuid references skill(id)
);

create table incident (
  id uuid primary key,
  title text not null,
  severity text not null check (severity in ('minor', 'major')),
  employee_id uuid references employee(id),
  retraining_task_created boolean default true,
  reassessment_required boolean default true
);

create table roadmap_level (
  id uuid primary key,
  level text not null,
  due_date date not null,
  complete boolean default false
);
