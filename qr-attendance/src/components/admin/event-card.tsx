"use client";

import { useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import QRCode from "qrcode";
import clsx from "clsx";
import Image from "next/image";

type EventCardProps = {
  event: {
    id: string;
    name: string;
    description: string | null;
    startTime: string;
    endTime: string | null;
    qrToken: string;
    _count: { checkIns: number };
  };
};

export function EventCard({ event }: EventCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin] = useState<string>(() => (typeof window !== "undefined" ? window.location.origin : ""));

  const attendeeCount = event._count.checkIns;

  useEffect(() => {
    const base = origin || (typeof window !== "undefined" ? window.location.origin : "");
    const url = `${base}/employee/check-in?token=${event.qrToken}`;
    QRCode.toDataURL(url, { width: 360, margin: 2 })
      .then(setQrDataUrl)
      .catch((error) => {
        console.error("QR generation failed", error);
      });
  }, [event.qrToken, origin]);

  const scheduleLabel = useMemo(() => {
    const start = new Date(event.startTime);
    const end = event.endTime ? new Date(event.endTime) : null;

    const startFormatted = format(start, "MMM d, yyyy • h:mm a");
    const relative = formatDistanceToNow(start, { addSuffix: true });

    if (!end) {
      return `${startFormatted} (${relative})`;
    }

    const endFormatted = format(end, "h:mm a");
    return `${startFormatted} → ${endFormatted} (${relative})`;
  }, [event.endTime, event.startTime]);

  const handleCopy = async () => {
    try {
      const link = `${(origin || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "")}/employee/check-in?token=${event.qrToken}`;
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      console.error("Copy failed", error);
    }
  };

  return (
    <div className="glass-panel flex flex-col gap-5 p-6 md:flex-row md:items-center md:gap-8">
      <div className="flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-200">
            Live
          </span>
          <span className="text-xs text-slate-400">{scheduleLabel}</span>
        </div>
        <div>
          <h3 className="text-2xl font-semibold text-slate-50">{event.name}</h3>
          {event.description && <p className="mt-2 text-sm text-slate-400">{event.description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <div className="flex items-center gap-2 rounded-full border border-slate-800/60 bg-slate-900/60 px-3 py-1">
            <span className="size-2 rounded-full bg-emerald-400" />
            {attendeeCount} check-ins
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-800/60 bg-slate-900/60 px-3 py-1 font-mono text-xs text-slate-400">
            Token: {event.qrToken.slice(0, 6)}…
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <span className="size-2 rounded-full bg-cyan-300" />
            {copied ? "Link copied!" : "Copy check-in link"}
          </button>
        </div>
      </div>

      <div
        className={clsx(
          "flex shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-800/70 bg-slate-950/70 p-4",
          "shadow-inner shadow-slate-900/70"
        )}
      >
        {qrDataUrl ? (
          <Image
            src={qrDataUrl}
            alt={`QR code for ${event.name}`}
            width={160}
            height={160}
            unoptimized
            className="h-40 w-40 rounded-xl border border-slate-800/40 bg-white p-2"
          />
        ) : (
          <div className="flex h-40 w-40 items-center justify-center text-sm text-slate-500">Loading QR…</div>
        )}
        <p className="mt-3 text-center text-xs text-slate-400">
          Scan to check-in
          <br />
          {origin.replace(/^https?:\/\//, "")}
        </p>
      </div>
    </div>
  );
}
