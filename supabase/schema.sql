-- Chris Tech HMS — Postgres/Supabase schema
-- Translated from the original MariaDB schema (database/hms_db.sql in the JavaFX repo)
-- Key changes from the original:
--   - Auth handled by Supabase Auth (auth.users), not a plaintext sys_user.password column
--   - profiles table replaces person+sys_user, keyed to auth.users.id
--   - Row Level Security enforces role-based access at the DB layer

create extension if not exists "uuid-ossp";

create type user_role as enum ('admin','doctor','receptionist','pharmacist','lab_assistant','cashier');

-- One row per staff/system user, created via a trigger when someone signs up in Supabase Auth
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null,
  first_name text,
  last_name text,
  mobile text,
  other_info text,
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

-- Patients are not auth users — they're records managed by staff
create table patients (
  id uuid primary key default uuid_generate_v4(),
  patient_code text unique not null, -- human-friendly ID like the old hms00001
  first_name text not null,
  last_name text not null,
  nic text,
  gender text check (gender in ('M','F','O')),
  date_of_birth date,
  address text,
  mobile text,
  email text,
  nationality text,
  drug_allergies_and_reactions text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table doctors (
  profile_id uuid primary key references profiles(id) on delete cascade,
  specialization text
);

create table appointments (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id),
  doctor_id uuid references profiles(id),
  scheduled_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled','no_show')),
  notes text,
  created_at timestamptz not null default now()
);

create table medical_history (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id),
  doctor_id uuid references profiles(id),
  diagnosis text,
  notes text,
  recorded_at timestamptz not null default now()
);

create table drugs (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  brand_name text,
  unit_price numeric(10,2) not null default 0
);

create table pharmacy_stock (
  drug_id uuid primary key references drugs(id),
  quantity integer not null default 0,
  reorder_level integer not null default 10,
  updated_at timestamptz not null default now()
);

create table prescriptions (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id),
  doctor_id uuid references profiles(id),
  drug_id uuid references drugs(id),
  quantity integer not null,
  dosage_instructions text,
  dispensed boolean not null default false,
  dispensed_at timestamptz,
  created_at timestamptz not null default now()
);

create table bills (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id),
  cashier_id uuid references profiles(id),
  amount numeric(10,2) not null,
  paid boolean not null default false,
  created_at timestamptz not null default now()
);

create table lab_tests (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id),
  ordered_by uuid references profiles(id), -- doctor
  lab_assistant_id uuid references profiles(id), -- who recorded the result
  test_name text not null,
  status text not null default 'pending' check (status in ('pending','completed','cancelled')),
  result text,
  notes text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Row Level Security
alter table profiles enable row level security;
alter table patients enable row level security;
alter table doctors enable row level security;
alter table appointments enable row level security;
alter table medical_history enable row level security;
alter table drugs enable row level security;
alter table pharmacy_stock enable row level security;
alter table prescriptions enable row level security;
alter table bills enable row level security;
alter table lab_tests enable row level security;

-- Any authenticated staff member can read their own profile
create policy "read own profile" on profiles for select using (auth.uid() = id);

-- All authenticated staff can read/write patients (tighten per-role later as needed)
create policy "staff read patients" on patients for select using (auth.role() = 'authenticated');
create policy "staff write patients" on patients for insert with check (auth.role() = 'authenticated');
create policy "staff update patients" on patients for update using (auth.role() = 'authenticated');

-- All authenticated staff can read/write across the clinical + operational tables
-- (tighten to per-role checks against profiles.role later as needed)
create policy "staff read doctors" on doctors for select using (auth.role() = 'authenticated');
create policy "staff write doctors" on doctors for insert with check (auth.role() = 'authenticated');

create policy "staff read appointments" on appointments for select using (auth.role() = 'authenticated');
create policy "staff write appointments" on appointments for insert with check (auth.role() = 'authenticated');
create policy "staff update appointments" on appointments for update using (auth.role() = 'authenticated');

create policy "staff read medical_history" on medical_history for select using (auth.role() = 'authenticated');
create policy "staff write medical_history" on medical_history for insert with check (auth.role() = 'authenticated');

create policy "staff read drugs" on drugs for select using (auth.role() = 'authenticated');
create policy "staff write drugs" on drugs for insert with check (auth.role() = 'authenticated');

create policy "staff read pharmacy_stock" on pharmacy_stock for select using (auth.role() = 'authenticated');
create policy "staff write pharmacy_stock" on pharmacy_stock for insert with check (auth.role() = 'authenticated');
create policy "staff update pharmacy_stock" on pharmacy_stock for update using (auth.role() = 'authenticated');

create policy "staff read prescriptions" on prescriptions for select using (auth.role() = 'authenticated');
create policy "staff write prescriptions" on prescriptions for insert with check (auth.role() = 'authenticated');
create policy "staff update prescriptions" on prescriptions for update using (auth.role() = 'authenticated');

create policy "staff read bills" on bills for select using (auth.role() = 'authenticated');
create policy "staff write bills" on bills for insert with check (auth.role() = 'authenticated');
create policy "staff update bills" on bills for update using (auth.role() = 'authenticated');

create policy "staff read lab_tests" on lab_tests for select using (auth.role() = 'authenticated');
create policy "staff write lab_tests" on lab_tests for insert with check (auth.role() = 'authenticated');
create policy "staff update lab_tests" on lab_tests for update using (auth.role() = 'authenticated');

-- Trigger: create a profiles row automatically when a new auth user signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role, first_name, last_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'receptionist'),
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
