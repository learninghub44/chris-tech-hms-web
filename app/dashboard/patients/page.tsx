import Link from "next/link";
import { createClient } from "@/lib/supabase-server";

export default async function PatientsPage() {
  const supabase = await createClient();
  const { data: patients, error } = await supabase
    .from("patients")
    .select("id, patient_code, first_name, last_name, mobile, gender, date_of_birth")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-white">Patients</h1>
        <Link
          href="/dashboard/patients/new"
          className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 transition"
        >
          + Register Patient
        </Link>
      </div>

      {error && <p className="text-red-400 text-sm">{error.message}</p>}

      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-left">
            <tr>
              <th className="px-4 py-3">Patient ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3">Mobile</th>
            </tr>
          </thead>
          <tbody>
            {patients?.map((p) => (
              <tr key={p.id} className="border-t border-slate-800 text-slate-200">
                <td className="px-4 py-3 font-mono text-xs">{p.patient_code}</td>
                <td className="px-4 py-3">{p.first_name} {p.last_name}</td>
                <td className="px-4 py-3">{p.gender}</td>
                <td className="px-4 py-3">{p.date_of_birth}</td>
                <td className="px-4 py-3">{p.mobile}</td>
              </tr>
            ))}
            {patients?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No patients registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
