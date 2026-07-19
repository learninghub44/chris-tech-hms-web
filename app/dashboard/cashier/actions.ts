"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

export async function createBill(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("bills").insert({
    patient_id: formData.get("patient_id") as string,
    cashier_id: user?.id ?? null,
    amount: Number(formData.get("amount")),
  });
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/cashier");
}

export async function markPaid(billId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("bills").update({ paid: true }).eq("id", billId);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/cashier");
}
