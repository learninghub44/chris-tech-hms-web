import { createClient } from "@/lib/supabase-server";
import { getPatientOptions } from "@/lib/patients";
import type { BillRow } from "@/lib/types";
import { createBill, markPaid } from "./actions";

export default async function CashierPage() {
  const supabase = await createClient();
  const patients = await getPatientOptions();

  const { data: bills, error } = await supabase
    .from("bills")
    .select("id, patient_id, cashier_id, amount, paid, created_at, patients(id, patient_code, first_name, last_name)")
    .order("created_at", { ascending: false });

  const typedBills = (bills ?? []) as unknown as BillRow[];
  const unpaidTotal = typedBills
    .filter((b) => !b.paid)
    .reduce((sum, b) => sum + Number(b.amount), 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Cashier — Billing</h1>
        <div className="text-sm text-slate-400">
          Outstanding: <span className="text-red-400 font-medium">KES {unpaidTotal.toFixed(2)}</span>
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {typedBills.map((b) => (
              <tr key={b.id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3">
                  {b.patients ? `${b.patients.first_name} ${b.patients.last_name}` : "—"}
                </td>
                <td className="px-4 py-3">KES {Number(b.amount).toFixed(2)}</td>
                <td className="px-4 py-3 text-slate-400">{new Date(b.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-xs " +
                      (b.paid ? "bg-emerald-900 text-emerald-300" : "bg-amber-900 text-amber-300")
                    }
                  >
                    {b.paid ? "Paid" : "Unpaid"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {!b.paid && (
                    <form action={markPaid.bind(null, b.id)}>
                      <button type="submit" className="text-emerald-400 hover:text-emerald-300 text-sm">
                        Mark Paid
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {typedBills.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No bills recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="text-lg font-medium text-white">New Bill</h2>
        <form action={createBill} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Patient</label>
            <select
              name="patient_id"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            >
              <option value="">Select patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.first_name} {p.last_name} ({p.patient_code})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Amount (KES)</label>
            <input
              name="amount"
              type="number"
              step="0.01"
              min="0"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
          >
            Create Bill
          </button>
        </form>
      </section>
    </div>
  );
}
