import { createClient } from "@/lib/supabase-server";
import type { PatientLite } from "@/lib/types";

export async function getPatientOptions(): Promise<PatientLite[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("patients")
    .select("id, patient_code, first_name, last_name")
    .order("first_name", { ascending: true });

  return (data ?? []) as PatientLite[];
}
