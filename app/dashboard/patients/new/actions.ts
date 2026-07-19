"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

export async function registerPatient(formData: FormData) {
  const supabase = await createClient();

  const patientCode = `HMS${Date.now().toString().slice(-8)}`;

  const { error } = await supabase.from("patients").insert({
    patient_code: patientCode,
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    nic: formData.get("nic") as string,
    gender: formData.get("gender") as string,
    date_of_birth: formData.get("date_of_birth") as string,
    address: formData.get("address") as string,
    mobile: formData.get("mobile") as string,
    email: formData.get("email") as string,
    drug_allergies_and_reactions: formData.get("allergies") as string,
  });

  if (error) throw new Error(error.message);

  redirect("/dashboard/patients");
}
