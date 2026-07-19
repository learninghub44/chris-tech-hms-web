"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

export async function bookAppointment(formData: FormData) {
  const supabase = await createClient();

  const scheduledDate = formData.get("scheduled_date") as string;
  const scheduledTime = formData.get("scheduled_time") as string;
  const doctorId = (formData.get("doctor_id") as string) || null;

  const { error } = await supabase.from("appointments").insert({
    patient_id: formData.get("patient_id") as string,
    doctor_id: doctorId,
    scheduled_at: new Date(`${scheduledDate}T${scheduledTime}`).toISOString(),
    notes: (formData.get("notes") as string) || null,
  });

  if (error) throw new Error(error.message);

  redirect("/dashboard/receptionist");
}
