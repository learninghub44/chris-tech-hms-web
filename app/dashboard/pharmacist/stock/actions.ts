"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

export async function addDrug(formData: FormData) {
  const supabase = await createClient();

  const { data: drug, error: drugError } = await supabase
    .from("drugs")
    .insert({
      name: formData.get("name") as string,
      brand_name: (formData.get("brand_name") as string) || null,
      unit_price: Number(formData.get("unit_price") || 0),
    })
    .select("id")
    .single();

  if (drugError || !drug) throw new Error(drugError?.message ?? "Failed to create drug");

  const { error: stockError } = await supabase.from("pharmacy_stock").insert({
    drug_id: drug.id,
    quantity: Number(formData.get("quantity") || 0),
    reorder_level: Number(formData.get("reorder_level") || 10),
  });
  if (stockError) throw new Error(stockError.message);

  revalidatePath("/dashboard/pharmacist/stock");
}

export async function restockDrug(drugId: string, formData: FormData) {
  const supabase = await createClient();

  const { data: stock, error: fetchError } = await supabase
    .from("pharmacy_stock")
    .select("quantity")
    .eq("drug_id", drugId)
    .single();

  if (fetchError || !stock) throw new Error(fetchError?.message ?? "Stock row not found");

  const addQuantity = Number(formData.get("add_quantity") || 0);

  const { error } = await supabase
    .from("pharmacy_stock")
    .update({ quantity: stock.quantity + addQuantity, updated_at: new Date().toISOString() })
    .eq("drug_id", drugId);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/pharmacist/stock");
}
