import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import type { PrescriptionRow } from "@/lib/types";
import { dispensePrescription } from "./actions";

export default async function PharmacistPage() {
  const supabase = await createClient();
  const { data: prescriptions, error } = await supabase
    .from("prescriptions")
    .select(
      "id, patient_id, doctor_id, drug_id, quantity, dosage_instructions, created_at, dispensed, patients(id, patient_code, first_name, last_name), drugs(id, name, brand_name)"
    )
    .order("created_at", { ascending: true });

  const typedPrescriptions = (prescriptions ?? []) as unknown as PrescriptionRow[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Pharmacist — Prescriptions</h1>
        <Link
          href="/dashboard/pharmacist/stock"
          className="rounded-md bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium px-4 py-2 transition"
        >
          Manage Stock →
        </Link>
      </div>

      {error && <p className="text-red-400 text-sm">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Drug</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Dosage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {typedPrescriptions.map((p) => (
              <tr key={p.id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3">
                  {p.patients ? `${p.patients.first_name} ${p.patients.last_name}` : "—"}
                </td>
                <td className="px-4 py-3">{p.drugs?.name ?? "—"}</td>
                <td className="px-4 py-3">{p.quantity}</td>
                <td className="px-4 py-3 text-slate-400">{p.dosage_instructions ?? "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-xs " +
                      (p.dispensed ? "bg-emerald-900 text-emerald-300" : "bg-amber-900 text-amber-300")
                    }
                  >
                    {p.dispensed ? "Dispensed" : "Pending"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {!p.dispensed && (
                    <form action={dispensePrescription.bind(null, p.id)}>
                      <button
                        type="submit"
                        className="text-emerald-400 hover:text-emerald-300 text-sm"
                      >
                        Dispense
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {typedPrescriptions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No prescriptions yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
