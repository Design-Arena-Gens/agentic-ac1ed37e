import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { ScannerClient } from "./scanner-client";
import { auth } from "@/auth";

export default async function ScannerPage() {
  const session = await auth();

  if (!session) {
    redirect("/login?callbackUrl=/employee/scanner");
  }

  if (session.user.role !== Role.EMPLOYEE) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <h1 className="text-3xl font-semibold text-slate-50">Scan attendance QR</h1>
      <ScannerClient />
    </div>
  );
}
