-- Chris Tech HMS — sample seed data
-- Run this in the Supabase SQL editor (or `supabase db execute`) using the
-- service role / SQL editor context so RLS doesn't block the inserts.
--
-- Staff-linked columns (doctor_id, cashier_id, ordered_by, lab_assistant_id,
-- created_by) are left NULL here on purpose: real staff rows only exist once
-- someone signs up through Supabase Auth (which fires handle_new_user()).
-- Once you've created a doctor/receptionist/etc. account, you can update
-- these rows to assign them, e.g.:
--   update appointments set doctor_id = '<profile-uuid>' where id = '...';

-- Note: patients and drugs are safe to re-run (guarded by unique patient_code /
-- fixed drug ids). Appointments, lab_tests, prescriptions, and bills have no
-- natural unique key, so re-running this script will insert duplicates of
-- those — only run those inserts once per environment.

-- Patients
insert into patients (patient_code, first_name, last_name, nic, gender, date_of_birth, address, mobile, email, nationality, drug_allergies_and_reactions)
values
  ('HMS00001', 'Wanjiru', 'Kamau', '29384756', 'F', '1990-04-12', 'Kisii Town, Kisii County', '0712345001', 'wanjiru.kamau@example.com', 'Kenyan', 'Penicillin'),
  ('HMS00002', 'Otieno', 'Odhiambo', '31029384', 'M', '1985-11-02', 'Bomet Town, Bomet County', '0712345002', 'otieno.odhiambo@example.com', 'Kenyan', null),
  ('HMS00003', 'Achieng', 'Mwangi', '40192837', 'F', '2001-07-19', 'Nyamira, Nyamira County', '0712345003', 'achieng.mwangi@example.com', 'Kenyan', 'Sulfa drugs'),
  ('HMS00004', 'Kiprono', 'Cheruiyot', '50293847', 'M', '1978-01-30', 'Bomet, Bomet County', '0712345004', 'kiprono.cheruiyot@example.com', 'Kenyan', null),
  ('HMS00005', 'Nyaboke', 'Ondieki', '60384756', 'F', '1995-09-08', 'Kisii, Kisii County', '0712345005', 'nyaboke.ondieki@example.com', 'Kenyan', null)
on conflict (patient_code) do nothing;

-- Drugs
insert into drugs (id, name, brand_name, unit_price)
values
  ('a0000000-0000-0000-0000-000000000001', 'Amoxicillin 500mg', 'Amoxil', 15.00),
  ('a0000000-0000-0000-0000-000000000002', 'Paracetamol 500mg', 'Panadol', 5.00),
  ('a0000000-0000-0000-0000-000000000003', 'Ibuprofen 400mg', 'Brufen', 8.00),
  ('a0000000-0000-0000-0000-000000000004', 'Metformin 500mg', 'Glucophage', 12.00),
  ('a0000000-0000-0000-0000-000000000005', 'Amlodipine 5mg', 'Norvasc', 20.00)
on conflict (id) do nothing;

-- Pharmacy stock (one row per drug)
insert into pharmacy_stock (drug_id, quantity, reorder_level)
values
  ('a0000000-0000-0000-0000-000000000001', 200, 30),
  ('a0000000-0000-0000-0000-000000000002', 500, 50),
  ('a0000000-0000-0000-0000-000000000003', 150, 25),
  ('a0000000-0000-0000-0000-000000000004', 8, 20), -- intentionally low, to show the reorder-level warning
  ('a0000000-0000-0000-0000-000000000005', 60, 15)
on conflict (drug_id) do nothing;

-- Appointments (unassigned doctor — assign once a doctor account exists)
insert into appointments (patient_id, scheduled_at, status, notes)
select id, now() + interval '1 day', 'scheduled', 'Follow-up on hypertension'
from patients where patient_code = 'HMS00001';

insert into appointments (patient_id, scheduled_at, status, notes)
select id, now() + interval '2 days', 'scheduled', 'General checkup'
from patients where patient_code = 'HMS00002';

insert into appointments (patient_id, scheduled_at, status, notes)
select id, now() - interval '3 days', 'completed', 'Malaria treatment'
from patients where patient_code = 'HMS00003';

-- Lab tests
insert into lab_tests (patient_id, test_name, status, notes)
select id, 'Full Blood Count', 'pending', 'Routine screening'
from patients where patient_code = 'HMS00004';

insert into lab_tests (patient_id, test_name, status, result, completed_at, notes)
select id, 'Malaria Test (RDT)', 'completed', 'Negative', now() - interval '2 days', null
from patients where patient_code = 'HMS00003';

-- Prescriptions
insert into prescriptions (patient_id, drug_id, quantity, dosage_instructions, dispensed)
select p.id, 'a0000000-0000-0000-0000-000000000002', 20, 'Twice daily after meals', false
from patients p where p.patient_code = 'HMS00001';

insert into prescriptions (patient_id, drug_id, quantity, dosage_instructions, dispensed, dispensed_at)
select p.id, 'a0000000-0000-0000-0000-000000000001', 14, 'Three times daily for 7 days', true, now() - interval '1 day'
from patients p where p.patient_code = 'HMS00003';

-- Bills
insert into bills (patient_id, amount, paid)
select id, 1500.00, false from patients where patient_code = 'HMS00001';

insert into bills (patient_id, amount, paid)
select id, 800.00, true from patients where patient_code = 'HMS00003';

insert into bills (patient_id, amount, paid)
select id, 2200.00, false from patients where patient_code = 'HMS00005';
