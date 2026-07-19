"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

export async function recordDiagnosis(appointmentId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: appointment } = await supabase
    .from("appointments")
    .select("patient_id")
    .eq("id", appointmentId)
    .single();

  if (!appointment) throw new Error("Appointment not found");

  const { error: historyError } = await supabase.from("medical_history").insert({
    patient_id: appointment.patient_id,
    doctor_id: user?.id ?? null,
    diagnosis: formData.get("diagnosis") as string,
    notes: (formData.get("notes") as string) || null,
  });
  if (historyError) throw new Error(historyError.message);

  const { error: statusError } = await supabase
    .from("appointments")
    .update({ status: "completed" })
    .eq("id", appointmentId);
  if (statusError) throw new Error(statusError.message);

  revalidatePath(`/dashboard/doctor/${appointmentId}`);
  revalidatePath("/dashboard/doctor");
}

export async function writePrescription(appointmentId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: appointment } = await supabase
    .from("appointments")
    .select("patient_id")
    .eq("id", appointmentId)
    .single();

  if (!appointment) throw new Error("Appointment not found");

  const { error } = await supabase.from("prescriptions").insert({
    patient_id: appointment.patient_id,
    doctor_id: user?.id ?? null,
    drug_id: formData.get("drug_id") as string,
    quantity: Number(formData.get("quantity")),
    dosage_instructions: (formData.get("dosage_instructions") as string) || null,
  });
  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/doctor/${appointmentId}`);
}
