import { createClient } from "@/lib/supabase-server";
import { getPatientOptions } from "@/lib/patients";
import { bookAppointment } from "./actions";

export default async function NewAppointmentPage() {
  const supabase = await createClient();
  const patients = await getPatientOptions();
  const { data: doctors } = await supabase
    .from("doctors")
    .select("profile_id, specialization, profiles(id, first_name, last_name)");

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-white mb-6">Book Appointment</h1>

      <form action={bookAppointment} className="space-y-4 bg-slate-900 border border-slate-800 rounded-xl p-6">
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
          <label className="text-sm text-slate-400">Doctor</label>
          <select
            name="doctor_id"
            className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
          >
            <option value="">Unassigned</option>
            {(doctors ?? []).map((d) => {
              const profile = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
              return (
                <option key={d.profile_id} value={d.profile_id}>
                  Dr. {profile?.first_name ?? ""} {profile?.last_name ?? ""}
                  {d.specialization ? ` — ${d.specialization}` : ""}
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Date</label>
            <input
              name="scheduled_date"
              type="date"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Time</label>
            <input
              name="scheduled_time"
              type="time"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            />
          </div>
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
          Book Appointment
        </button>
      </form>
    </div>
  );
}
