"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";

const QrReader = dynamic(
  async () => {
    const mod = await import("react-qr-reader");
    return mod.QrReader;
  },
  { ssr: false }
);

export function ScannerClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleToken = (raw: string) => {
    try {
      setIsProcessing(true);
      let token = raw.trim();
      if (token.includes("token=")) {
        const url = new URL(token);
        token = url.searchParams.get("token") ?? token;
      }
      router.push(`/employee/check-in?token=${encodeURIComponent(token)}`);
    } catch (err) {
      console.error(err);
      setError("Unable to read QR code. Try again.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass-panel flex flex-col gap-6 p-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Scan QR code</h2>
        <p className="text-sm text-slate-400">
          Align the QR code inside the frame. Your camera feed never leaves your device.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-950/70">
        <QrReader
          onResult={(result, err) => {
            if (!!result && !isProcessing) {
              handleToken(result.getText());
            }
            if (err) {
              setError("Camera feed unavailable. Check permissions.");
            }
          }}
          scanDelay={500}
          constraints={{
            facingMode: "environment",
          }}
        />
      </div>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Manual fallback</p>
        <div className="flex flex-col gap-2 md:flex-row">
          <input
            type="text"
            value={manualToken}
            onChange={(event) => setManualToken(event.target.value)}
            placeholder="Enter event token"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          <button
            onClick={() => {
              if (!manualToken) {
                setError("Enter a valid token before submitting.");
                return;
              }
              handleToken(manualToken);
            }}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            Continue
          </button>
        </div>
        {error && <p className="text-sm text-rose-400">{error}</p>}
      </div>
    </div>
  );
}
