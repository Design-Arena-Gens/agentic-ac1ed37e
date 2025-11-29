import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/auth";

export default async function EmployeeHomePage() {
  const session = await auth();

  if (!session) {
    redirect("/login?callbackUrl=/employee");
  }

  if (session.user.role !== Role.EMPLOYEE) {
    redirect("/admin");
  }

  const [recentCheckIns, upcomingEvents, totalCheckIns] = await Promise.all([
    prisma.checkIn.findMany({
      where: { userId: session.user.id },
      orderBy: { timestamp: "desc" },
      include: { event: true },
      take: 6,
    }),
    prisma.event.findMany({
      where: {
        startTime: {
          gte: new Date(new Date().setHours(new Date().getHours() - 12)),
        },
      },
      orderBy: { startTime: "asc" },
      take: 4,
    }),
    prisma.checkIn.count({
      where: { userId: session.user.id },
    }),
  ]);

  const nextEvent = upcomingEvents[0] ?? null;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-4 py-10 md:py-12">
      <header className="glass-panel flex flex-col gap-6 p-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-cyan-300">Hello, {session.user.name}</p>
          <SignOutButton />
        </div>
        <h1 className="text-3xl font-semibold text-slate-50 md:text-4xl">You are on the attendance list</h1>
        <p className="max-w-xl text-sm text-slate-400">
          Scan the QR code at your workspace entrance or tap the link from your invite to complete your check-in.
          Your history updates in real-time below.
        </p>
        <div className="flex w-full flex-col gap-2 rounded-2xl border border-slate-800/70 bg-slate-950/60 p-6 text-sm text-slate-300 md:w-72">
          <div className="flex items-center justify-between">
            <span className="uppercase tracking-[0.32em] text-emerald-300/90">Total</span>
            <span className="text-2xl font-semibold text-slate-50">{totalCheckIns}</span>
          </div>
          <p className="text-xs text-slate-500">Successful check-ins recorded.</p>
          <a
            href="/employee/scanner"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-400/20 transition hover:brightness-110"
          >
            Launch QR scanner
          </a>
        </div>
      </header>

      {nextEvent && (
        <section className="glass-panel p-8">
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.35em] text-indigo-300/80">Next session</span>
            <h2 className="text-2xl font-semibold text-slate-50">{nextEvent.name}</h2>
            {nextEvent.description && <p className="text-sm text-slate-400">{nextEvent.description}</p>}
            <p className="text-xs text-slate-500">
              Starts {formatDistanceToNow(nextEvent.startTime, { addSuffix: true })}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <a
              href={`/employee/check-in?token=${nextEvent.qrToken}`}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-100 transition hover:bg-indigo-500/20"
            >
              Use event link
            </a>
            <span className="rounded-lg border border-slate-800/60 bg-slate-900/60 px-4 py-2 font-mono text-xs text-slate-400">
              Token: {nextEvent.qrToken}
            </span>
          </div>
        </section>
      )}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-slate-100">Upcoming events</h3>
          <div className="mt-4 space-y-3">
            {upcomingEvents.length === 0 && (
              <p className="text-sm text-slate-500">No upcoming events on your calendar yet.</p>
            )}
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-800/50 bg-slate-950/60 px-4 py-3 text-sm text-slate-300"
              >
                <p className="font-medium text-slate-100">{event.name}</p>
                <p className="text-xs text-slate-500">
                  Starts {formatDistanceToNow(event.startTime, { addSuffix: true })}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-100 transition hover:bg-cyan-500/20"
                    href={`/employee/check-in?token=${event.qrToken}`}
                  >
                    Check-in link
                  </a>
                  <span className="rounded-lg border border-slate-800/40 bg-slate-900/60 px-3 py-1 text-[11px] text-slate-500">
                    Token: {event.qrToken.slice(0, 6)}…
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-slate-100">Recent check-ins</h3>
          <div className="mt-4 space-y-4">
            {recentCheckIns.length === 0 && (
              <p className="text-sm text-slate-500">Scan your first QR to log attendance.</p>
            )}
            {recentCheckIns.map((checkIn) => (
              <div
                key={checkIn.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/50 bg-slate-950/60 px-4 py-3 text-sm text-slate-300"
              >
                <div>
                  <p className="font-medium text-slate-100">{checkIn.event.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatDistanceToNow(checkIn.timestamp, { addSuffix: true })}
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-emerald-200">
                  {checkIn.status.toLowerCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
