"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { format } from "date-fns";

type CheckInConfirmationProps = {
  event: {
    id: string;
    name: string;
    description: string | null;
    startTime: string;
    endTime: string | null;
    token: string;
  };
};

export function CheckInConfirmation({ event }: CheckInConfirmationProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const handleCheckIn = async () => {
    setStatus("loading");
    setMessage(null);

    const response = await fetch("/api/check-ins", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventToken: event.token,
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus("error");
      setMessage(payload.message ?? "Unable to complete check-in. Try again.");
      return;
    }

    setStatus("success");
    setMessage("Check-in successful! Redirecting you to your dashboard…");
    setTimeout(() => {
      router.push("/employee");
      router.refresh();
    }, 1800);
  };

  return (
    <div className="glass-panel flex flex-col gap-6 p-6">
      <div className="space-y-2">
        <span className="text-xs uppercase tracking-[0.35em] text-emerald-300/80">Confirm attendance</span>
        <h1 className="text-2xl font-semibold text-slate-50">{event.name}</h1>
        {event.description && <p className="text-sm text-slate-400">{event.description}</p>}
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-800/60 bg-slate-950/60 p-4 text-sm text-slate-300">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Scheduled</span>
          <span className="font-medium text-slate-100">
            {format(new Date(event.startTime), "MMM d, yyyy • h:mm a")}
          </span>
        </div>
        {event.endTime && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Ends</span>
            <span className="font-medium text-slate-100">
              {format(new Date(event.endTime), "MMM d, yyyy • h:mm a")}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Token</span>
          <span className="font-mono text-xs text-slate-400">{event.token}</span>
        </div>
      </div>

      <button
        onClick={handleCheckIn}
        disabled={status === "loading" || status === "success"}
        className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-400/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? "Completing check-in…" : status === "success" ? "Check-in saved" : "Complete check-in"}
      </button>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            status === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          {message}
        </div>
      )}

      <p className="text-xs text-slate-500">
        Having trouble? Return to the{" "}
        <a className="underline decoration-dotted decoration-slate-500" href="/employee/scanner">
          QR scanner
        </a>{" "}
        or contact your administrator.
      </p>
    </div>
  );
}
