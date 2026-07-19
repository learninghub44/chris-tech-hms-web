import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

const ROLE_MODULES = [
  { href: "/dashboard/patients", label: "Patients" },
  { href: "/dashboard/admin", label: "Admin" },
  { href: "/dashboard/doctor", label: "Doctor" },
  { href: "/dashboard/receptionist", label: "Receptionist" },
  { href: "/dashboard/pharmacist", label: "Pharmacist" },
  { href: "/dashboard/lab-assistant", label: "Lab Assistant" },
  { href: "/dashboard/cashier", label: "Cashier" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, first_name, last_name")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-5 flex flex-col">
        <h2 className="text-white font-semibold mb-1">Chris Tech HMS</h2>
        <p className="text-xs text-slate-500 mb-6">
          {profile ? `${profile.first_name ?? ""} ${profile.last_name ?? ""} · ${profile.role}` : user.email}
        </p>
        <nav className="flex flex-col gap-1">
          {ROLE_MODULES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="text-sm text-slate-300 hover:bg-slate-800 rounded-md px-3 py-2 transition"
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <form action="/auth/signout" method="post" className="mt-auto">
          <button className="text-sm text-slate-500 hover:text-red-400 transition">Sign out</button>
        </form>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
