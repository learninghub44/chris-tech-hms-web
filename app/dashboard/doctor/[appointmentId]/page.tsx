import { createClient } from "@/lib/supabase-server";
import type { DoctorAppointmentRow } from "@/lib/types";
import { recordDiagnosis, writePrescription } from "./actions";

export default async function DoctorAppointmentPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  const supabase = await createClient();

  const { data: appointment } = await supabase
    .from("appointments")
    .select(
      "id, patient_id, doctor_id, scheduled_at, status, notes, patients(id, patient_code, first_name, last_name), doctor:profiles(id, first_name, last_name)"
    )
    .eq("id", appointmentId)
    .single();

  const typedAppointment = appointment as unknown as DoctorAppointmentRow | null;
  const patient = typedAppointment?.patients ?? null;

  const { data: drugs } = await supabase.from("drugs").select("id, name, brand_name").order("name");

  const { data: history } = await supabase
    .from("medical_history")
    .select("id, diagnosis, notes, recorded_at")
    .eq("patient_id", typedAppointment?.patient_id ?? "")
    .order("recorded_at", { ascending: false });

  if (!typedAppointment) {
    return <p className="text-slate-500">Appointment not found.</p>;
  }

  const boundRecordDiagnosis = recordDiagnosis.bind(null, appointmentId);
  const boundWritePrescription = writePrescription.bind(null, appointmentId);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          {patient ? `${patient.first_name} ${patient.last_name}` : "Patient"}
        </h1>
        <p className="text-slate-500 text-sm">
          {patient?.patient_code} · {new Date(typedAppointment.scheduled_at).toLocaleString()}
        </p>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-medium text-white">Record Diagnosis</h2>
        <form action={boundRecordDiagnosis} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Diagnosis</label>
            <input
              name="diagnosis"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Notes</label>
            <textarea
              name="notes"
              rows={3}
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
          >
            Save Diagnosis & Complete Appointment
          </button>
        </form>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-medium text-white">Write Prescription</h2>
        <form action={boundWritePrescription} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Drug</label>
            <select
              name="drug_id"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            >
              <option value="">Select drug…</option>
              {(drugs ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                  {d.brand_name ? ` (${d.brand_name})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Quantity</label>
              <input
                name="quantity"
                type="number"
                min="1"
                required
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-slate-400">Dosage Instructions</label>
              <input
                name="dosage_instructions"
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
          >
            Send to Pharmacy
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-medium text-white mb-3">Medical History</h2>
        <div className="rounded-lg border border-slate-800 divide-y divide-slate-800">
          {(history ?? []).map((h) => (
            <div key={h.id} className="p-4">
              <p className="text-slate-200 text-sm font-medium">{h.diagnosis}</p>
              {h.notes && <p className="text-slate-500 text-sm mt-1">{h.notes}</p>}
              <p className="text-slate-600 text-xs mt-2">{new Date(h.recorded_at).toLocaleString()}</p>
            </div>
          ))}
          {(!history || history.length === 0) && (
            <p className="p-4 text-slate-500 text-sm">No prior history recorded.</p>
          )}
        </div>
      </section>
    </div>
  );
}
