import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CheckInConfirmation } from "./step-confirm";
import { auth } from "@/auth";

type CheckInPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function EmployeeCheckInPage(props: CheckInPageProps) {
  const session = await auth();

  if (!session) {
    redirect("/login?callbackUrl=/employee/check-in");
  }

  if (session.user.role !== Role.EMPLOYEE) {
    redirect("/admin");
  }

  const { token } = await props.searchParams;

  if (!token) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-10">
        <div className="glass-panel p-6 text-center text-slate-300">
          <h1 className="text-2xl font-semibold text-slate-100">Scan a QR code to access this page</h1>
          <p className="mt-2 text-sm text-slate-500">
            Use the QR scanner or enter your event token to continue with your attendance check-in.
          </p>
        </div>
      </div>
    );
  }

  const event = await prisma.event.findUnique({
    where: { qrToken: token },
  });

  if (!event) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-10">
        <div className="glass-panel p-6 text-center text-rose-300">
          <h1 className="text-2xl font-semibold text-rose-200">Event not found</h1>
          <p className="mt-2 text-sm text-rose-200/80">
            Please verify that you scanned the official QR code or re-launch the scanner to capture a new code.
          </p>
          <a
            href="/employee/scanner"
            className="mt-6 inline-flex items-center justify-center rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-400/20"
          >
            Back to scanner
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <CheckInConfirmation
        event={{
          id: event.id,
          name: event.name,
          description: event.description,
          startTime: event.startTime.toISOString(),
          endTime: event.endTime?.toISOString() ?? null,
          token: event.qrToken,
        }}
      />
    </div>
  );
}
