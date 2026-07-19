"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

export async function orderTest(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("lab_tests").insert({
    patient_id: formData.get("patient_id") as string,
    test_name: formData.get("test_name") as string,
    ordered_by: user?.id ?? null,
    notes: (formData.get("notes") as string) || null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/lab-assistant");
}

export async function recordResult(testId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("lab_tests")
    .update({
      result: formData.get("result") as string,
      status: "completed",
      lab_assistant_id: user?.id ?? null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", testId);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/lab-assistant");
}
