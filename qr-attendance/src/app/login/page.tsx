import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";
import { auth } from "@/auth";

export default async function LoginPage() {
  const session = await auth();

  if (session) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="glass-panel flex w-full max-w-4xl flex-col gap-12 p-10 md:flex-row md:gap-16">
        <div className="flex flex-1 flex-col justify-center gap-6">
          <span className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.35em] text-cyan-300/80">
            Pulse Attendance
          </span>
          <h1 className="text-3xl font-semibold text-slate-50 md:text-4xl">
            Secure QR-powered attendance management.
          </h1>
          <p className="text-base text-slate-400 md:text-lg">
            Manage on-site and remote check-ins with live dashboards, instant auditing, and role-aware access
            controls built for hybrid teams.
          </p>
          <div className="grid grid-cols-1 gap-3 text-sm text-slate-400 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
              <p className="font-semibold text-slate-200">Generate event QR codes</p>
              <p>Spin up attendance events in seconds and monitor participation in real-time.</p>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
              <p className="font-semibold text-slate-200">Mobile-first employee flow</p>
              <p>Employees scan or tap to check-in, even in low-connectivity environments.</p>
            </div>
          </div>
        </div>

        <div className="flex-1 rounded-2xl border border-slate-800/70 bg-slate-950/60 p-8">
          <h2 className="mb-6 text-center text-2xl font-semibold text-slate-100">Sign in</h2>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
