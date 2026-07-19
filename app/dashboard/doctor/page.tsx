import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import type { DoctorAppointmentRow } from "@/lib/types";

export default async function DoctorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: appointments, error } = await supabase
    .from("appointments")
    .select(
      "id, patient_id, doctor_id, scheduled_at, status, notes, patients(id, patient_code, first_name, last_name), doctor:profiles(id, first_name, last_name)"
    )
    .eq("doctor_id", user?.id ?? "")
    .order("scheduled_at", { ascending: true });

  const typedAppointments = (appointments ?? []) as unknown as DoctorAppointmentRow[];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white mb-6">My Appointments</h1>

      {error && <p className="text-red-400 text-sm mb-4">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {typedAppointments.map((a) => (
              <tr key={a.id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3">
                  {a.patients ? `${a.patients.first_name} ${a.patients.last_name}` : "—"}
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
                        : "bg-slate-800 text-slate-300")
                    }
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/dashboard/doctor/${a.id}`}
                    className="text-emerald-400 hover:text-emerald-300 text-sm"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
            {typedAppointments.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No appointments assigned to you yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
