import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import type { AppointmentRow } from "@/lib/types";

export default async function ReceptionistPage() {
  const supabase = await createClient();
  const { data: appointments, error } = await supabase
    .from("appointments")
    .select(
      "id, patient_id, doctor_id, scheduled_at, status, notes, patients(id, patient_code, first_name, last_name), doctor:profiles(id, first_name, last_name)"
    )
    .order("scheduled_at", { ascending: true });

  const typedAppointments = (appointments ?? []) as unknown as AppointmentRow[];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-white">Receptionist — Appointments</h1>
        <Link
          href="/dashboard/receptionist/new"
          className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 transition"
        >
          + Book Appointment
        </Link>
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {typedAppointments.map((a) => (
              <tr key={a.id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3">
                  {a.patients ? `${a.patients.first_name} ${a.patients.last_name}` : "—"}
                </td>
                <td className="px-4 py-3">
                  {a.doctor ? `Dr. ${a.doctor.first_name ?? ""} ${a.doctor.last_name ?? ""}` : "Unassigned"}
                </td>
                <td className="px-4 py-3">{new Date(a.scheduled_at).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-xs " +
                      (a.status === "completed"
                        ? "bg-emerald-900 text-emerald-300"
                        : a.status === "cancelled"
                        ? "bg-red-900 text-red-300"
                        : a.status === "no_show"
                        ? "bg-amber-900 text-amber-300"
                        : "bg-slate-800 text-slate-300")
                    }
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{a.notes ?? "—"}</td>
              </tr>
            ))}
            {typedAppointments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No appointments booked yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
