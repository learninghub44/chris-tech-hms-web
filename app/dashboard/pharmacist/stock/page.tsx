import { createClient } from "@/lib/supabase-server";
import type { StockRow } from "@/lib/types";
import { addDrug, restockDrug } from "./actions";

export default async function PharmacyStockPage() {
  const supabase = await createClient();
  const { data: stock, error } = await supabase
    .from("pharmacy_stock")
    .select("drug_id, quantity, reorder_level, updated_at, drugs(id, name, brand_name, unit_price)")
    .order("quantity", { ascending: true });

  const typedStock = (stock ?? []) as unknown as StockRow[];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-white">Pharmacy Stock</h1>

      {error && <p className="text-red-400 text-sm">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Drug</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Reorder Level</th>
              <th className="px-4 py-3">Restock</th>
            </tr>
          </thead>
          <tbody>
            {typedStock.map((s) => (
              <tr key={s.drug_id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3">
                  {s.drugs?.name ?? "—"}
                  {s.drugs?.brand_name && <span className="text-slate-500"> ({s.drugs.brand_name})</span>}
                </td>
                <td className="px-4 py-3">KES {Number(s.drugs?.unit_price ?? 0).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={s.quantity <= s.reorder_level ? "text-red-400 font-medium" : ""}>
                    {s.quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{s.reorder_level}</td>
                <td className="px-4 py-3">
                  <form action={restockDrug.bind(null, s.drug_id)} className="flex gap-2">
                    <input
                      name="add_quantity"
                      type="number"
                      min="1"
                      placeholder="Qty"
                      required
                      className="w-20 rounded-md bg-slate-800 border border-slate-700 px-2 py-1 text-white text-xs outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="rounded-md bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-1 transition"
                    >
                      Add
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {typedStock.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No drugs in stock yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="text-lg font-medium text-white">Add New Drug</h2>
        <form action={addDrug} className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Drug Name</label>
              <input
                name="name"
                required
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Brand Name</label>
              <input
                name="brand_name"
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Unit Price (KES)</label>
              <input
                name="unit_price"
                type="number"
                step="0.01"
                min="0"
                required
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Initial Quantity</label>
              <input
                name="quantity"
                type="number"
                min="0"
                required
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Reorder Level</label>
              <input
                name="reorder_level"
                type="number"
                min="0"
                defaultValue={10}
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
          >
            Add Drug
          </button>
        </form>
      </section>
    </div>
  );
}
