import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CreateEventForm } from "./create-event-form";
import { CreateUserForm } from "./create-user-form";
import { EventCard } from "@/components/admin/event-card";
import { format } from "date-fns";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/auth";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session || session.user.role !== Role.ADMIN) {
    redirect("/login?callbackUrl=/admin");
  }

  const [events, totalCheckIns, todayCheckIns, totalEmployees, recentCheckIns, recentUsers] =
    await Promise.all([
      prisma.event.findMany({
        include: {
          _count: { select: { checkIns: true } },
        },
        orderBy: { startTime: "desc" },
      }),
      prisma.checkIn.count(),
      prisma.checkIn.count({
        where: {
          timestamp: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.user.count({
        where: { role: Role.EMPLOYEE },
      }),
      prisma.checkIn.findMany({
        take: 8,
        orderBy: { timestamp: "desc" },
        include: {
          user: { select: { name: true, email: true } },
          event: { select: { name: true } },
        },
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      }),
    ]);

  const activeEvents = events.filter((event) => {
    if (!event.endTime) {
      return true;
    }
    return event.endTime > new Date();
  }).length;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-10 md:py-14">
      <header className="glass-panel flex flex-col gap-6 p-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <p className="text-sm text-slate-400">Welcome back, {session.user.name}</p>
          <SignOutButton />
        </div>
        <div>
          <h1 className="text-3xl font-semibold text-slate-50 md:text-4xl">Attendance command center</h1>
          <p className="mt-2 max-w-xl text-sm text-slate-400">
            Monitor live participation, launch QR-enabled events, and onboard team members with secure access in
            minutes.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm text-slate-300">
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">Today</p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">{todayCheckIns}</p>
            <p className="text-xs text-slate-500">Check-ins recorded</p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300/80">Active events</p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">{activeEvents}</p>
            <p className="text-xs text-slate-500">Open attendance windows</p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.35em] text-indigo-300/80">Team</p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">{totalEmployees}</p>
            <p className="text-xs text-slate-500">Registered employees</p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.35em] text-amber-300/80">All time</p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">{totalCheckIns}</p>
            <p className="text-xs text-slate-500">Total check-ins</p>
          </div>
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <CreateEventForm />
        <CreateUserForm />
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="section-title">Live events</h2>
          <p className="text-sm text-slate-400">
            Generate QR codes instantly. Share the check-in link or project the QR code at your entry point.
          </p>
        </div>
        <div className="grid gap-4">
          {events.length === 0 && (
            <div className="glass-panel flex min-h-[200px] items-center justify-center p-10 text-center text-slate-400">
              Launch your first attendance event to start capturing participation.
            </div>
          )}
          {events.map((event) => (
            <EventCard key={event.id} event={{ ...event, startTime: event.startTime.toISOString(), endTime: event.endTime ? event.endTime.toISOString() : null }} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-100">Recent check-ins</h3>
            <span className="text-xs text-slate-500">Last {recentCheckIns.length} events</span>
          </div>
          <div className="mt-4 space-y-4">
            {recentCheckIns.length === 0 && (
              <p className="text-sm text-slate-500">No check-ins yet. They will appear here instantly.</p>
            )}
            {recentCheckIns.map((checkIn) => (
              <div
                key={checkIn.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/50 bg-slate-950/60 px-4 py-3 text-sm text-slate-300"
              >
                <div>
                  <p className="font-medium text-slate-100">{checkIn.user.name}</p>
                  <p className="text-xs text-slate-500">{checkIn.event.name}</p>
                </div>
                <span className="text-xs text-slate-500">
                  {format(checkIn.timestamp, "MMM d, yyyy • h:mm a")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-100">Newest teammates</h3>
            <span className="text-xs text-slate-500">Auto-provisioned</span>
          </div>
          <div className="mt-4 space-y-4">
            {recentUsers.length === 0 && (
              <p className="text-sm text-slate-500">Invite your first teammate to get started.</p>
            )}
            {recentUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/50 bg-slate-950/60 px-4 py-3 text-sm text-slate-300"
              >
                <div>
                  <p className="font-medium text-slate-100">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <span className="text-xs uppercase tracking-[0.35em] text-cyan-200">
                  {user.role === Role.ADMIN ? "Admin" : "Employee"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
