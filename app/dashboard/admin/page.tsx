import { createClient } from "@/lib/supabase-server";

export default async function AdminPage() {
  const supabase = await createClient();

  const [
    { count: patientCount },
    { count: appointmentCount },
    { count: unpaidBillCount },
    { data: staff, error },
  ] = await Promise.all([
    supabase.from("patients").select("*", { count: "exact", head: true }),
    supabase.from("appointments").select("*", { count: "exact", head: true }),
    supabase.from("bills").select("*", { count: "exact", head: true }).eq("paid", false),
    supabase
      .from("profiles")
      .select("id, first_name, last_name, role, mobile, suspended, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const stats = [
    { label: "Patients", value: patientCount ?? 0 },
    { label: "Appointments", value: appointmentCount ?? 0 },
    { label: "Unpaid Bills", value: unpaidBillCount ?? 0 },
    { label: "Staff", value: staff?.length ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-white">Admin — Overview</h1>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-slate-800 bg-slate-900 p-5">
            <p className="text-slate-500 text-sm">{s.label}</p>
            <p className="text-white text-3xl font-semibold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-lg font-medium text-white mb-3">Staff</h2>
        {error && <p className="text-red-400 text-sm mb-4">{error.message}</p>}
        <div className="rounded-lg border border-slate-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-400 text-left">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {(staff ?? []).map((s) => (
                <tr key={s.id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-3">{s.first_name} {s.last_name}</td>
                  <td className="px-4 py-3 capitalize">{s.role.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-slate-400">{s.mobile ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-xs " +
                        (s.suspended ? "bg-red-900 text-red-300" : "bg-emerald-900 text-emerald-300")
                      }
                    >
                      {s.suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {(!staff || staff.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No staff accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
