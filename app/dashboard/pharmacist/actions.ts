"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

export async function dispensePrescription(prescriptionId: string) {
  const supabase = await createClient();

  const { data: prescription, error: fetchError } = await supabase
    .from("prescriptions")
    .select("id, drug_id, quantity, dispensed")
    .eq("id", prescriptionId)
    .single();

  if (fetchError || !prescription) throw new Error(fetchError?.message ?? "Prescription not found");
  if (prescription.dispensed) return;

  const { data: stock } = await supabase
    .from("pharmacy_stock")
    .select("drug_id, quantity")
    .eq("drug_id", prescription.drug_id)
    .single();

  if (!stock || stock.quantity < prescription.quantity) {
    throw new Error("Insufficient stock to dispense this prescription");
  }

  const { error: stockError } = await supabase
    .from("pharmacy_stock")
    .update({ quantity: stock.quantity - prescription.quantity, updated_at: new Date().toISOString() })
    .eq("drug_id", prescription.drug_id);
  if (stockError) throw new Error(stockError.message);

  const { error: dispenseError } = await supabase
    .from("prescriptions")
    .update({ dispensed: true, dispensed_at: new Date().toISOString() })
    .eq("id", prescriptionId);
  if (dispenseError) throw new Error(dispenseError.message);

  revalidatePath("/dashboard/pharmacist");
  revalidatePath("/dashboard/pharmacist/stock");
}
