// Shared row types for dashboard modules.
// These mirror supabase/schema.sql; kept hand-written since the project
// isn't (yet) using `supabase gen types`.

export type PatientLite = {
  id: string;
  patient_code: string;
  first_name: string;
  last_name: string;
};

export type ProfileLite = {
  id: string;
  first_name: string | null;
  last_name: string | null;
};

export type AppointmentRow = {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  scheduled_at: string;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  notes: string | null;
  patients: PatientLite | null;
  doctor: ProfileLite | null;
};

export type DoctorAppointmentRow = AppointmentRow;

export type PrescriptionRow = {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  drug_id: string | null;
  quantity: number;
  dosage_instructions: string | null;
  created_at: string;
  dispensed: boolean;
  patients: PatientLite | null;
  drugs: { id: string; name: string; brand_name: string | null } | null;
};

export type StockRow = {
  drug_id: string;
  quantity: number;
  reorder_level: number;
  updated_at: string;
  drugs: { id: string; name: string; brand_name: string | null; unit_price: number } | null;
};

export type LabTestRow = {
  id: string;
  patient_id: string;
  ordered_by: string | null;
  lab_assistant_id: string | null;
  test_name: string;
  status: "pending" | "completed" | "cancelled";
  result: string | null;
  notes: string | null;
  created_at: string;
  completed_at: string | null;
  patients: PatientLite | null;
};

export type BillRow = {
  id: string;
  patient_id: string;
  cashier_id: string | null;
  amount: number;
  paid: boolean;
  created_at: string;
  patients: PatientLite | null;
};
