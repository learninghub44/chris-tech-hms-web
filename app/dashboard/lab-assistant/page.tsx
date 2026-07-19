import { getPatientOptions } from "@/lib/patients";
import { createClient } from "@/lib/supabase-server";
import type { LabTestRow } from "@/lib/types";
import { orderTest, recordResult } from "./actions";

export default async function LabAssistantPage() {
  const supabase = await createClient();
  const patients = await getPatientOptions();

  const { data: tests, error } = await supabase
    .from("lab_tests")
    .select(
      "id, patient_id, ordered_by, lab_assistant_id, test_name, status, result, notes, created_at, completed_at, patients(id, patient_code, first_name, last_name)"
    )
    .order("created_at", { ascending: true });

  const typedTests = (tests ?? []) as unknown as LabTestRow[];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-white">Lab Assistant — Tests</h1>

      {error && <p className="text-red-400 text-sm">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Test</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {typedTests.map((t) => (
              <tr key={t.id} className="border-t border-slate-800 text-slate-200 align-top">
                <td className="px-4 py-3">
                  {t.patients ? `${t.patients.first_name} ${t.patients.last_name}` : "—"}
                </td>
                <td className="px-4 py-3">{t.test_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-xs " +
                      (t.status === "completed"
                        ? "bg-emerald-900 text-emerald-300"
                        : t.status === "cancelled"
                        ? "bg-red-900 text-red-300"
                        : "bg-amber-900 text-amber-300")
                    }
                  >
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{t.result ?? "—"}</td>
                <td className="px-4 py-3">
                  {t.status === "pending" && (
                    <form action={recordResult.bind(null, t.id)} className="flex gap-2">
                      <input
                        name="result"
                        placeholder="Result"
                        required
                        className="w-32 rounded-md bg-slate-800 border border-slate-700 px-2 py-1 text-white text-xs outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        className="rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs px-3 py-1 transition"
                      >
                        Save
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {typedTests.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No lab tests ordered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="text-lg font-medium text-white">Order New Test</h2>
        <form action={orderTest} className="space-y-3">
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
            <label className="text-sm text-slate-400">Test Name</label>
            <input
              name="test_name"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Notes</label>
            <textarea
              name="notes"
              rows={2}
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
          >
            Order Test
          </button>
        </form>
      </section>
    </div>
  );
}
