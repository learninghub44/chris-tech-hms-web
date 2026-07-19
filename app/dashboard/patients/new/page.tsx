import { registerPatient } from "./actions";

export default function NewPatientPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-white mb-6">Register Patient</h1>

      <form action={registerPatient} className="space-y-4 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field name="first_name" label="First Name" required />
          <Field name="last_name" label="Last Name" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field name="nic" label="NIC / National ID" />
          <div className="space-y-1">
            <label className="text-sm text-slate-400">Gender</label>
            <select
              name="gender"
              required
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="O">Other</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field name="date_of_birth" label="Date of Birth" type="date" />
          <Field name="mobile" label="Mobile" required />
        </div>
        <Field name="email" label="Email" type="email" />
        <Field name="address" label="Address" />
        <div className="space-y-1">
          <label className="text-sm text-slate-400">Drug Allergies / Reactions</label>
          <textarea
            name="allergies"
            rows={3}
            className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="submit"
          className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 transition"
        >
          Register Patient
        </button>
      </form>
    </div>
  );
}

function Field({
  name, label, type = "text", required = false,
}: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <div className="space-y-1">
      <label className="text-sm text-slate-400">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-white outline-none focus:border-emerald-500"
      />
    </div>
  );
}
