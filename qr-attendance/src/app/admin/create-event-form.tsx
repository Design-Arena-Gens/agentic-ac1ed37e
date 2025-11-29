"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  name: z.string().min(3, "Event name must be at least 3 characters."),
  description: z.string().max(500).optional(),
  startTime: z.string({ required_error: "Start time is required." }),
  endTime: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function CreateEventForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = handleSubmit(async (data) => {
    setFormError(null);

    const response = await fetch("/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...data,
        endTime: data.endTime || null,
      }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setFormError(payload.message ?? "Unable to create event.");
      return;
    }

    reset();
    router.refresh();
  });

  return (
    <form
      onSubmit={onSubmit}
      className="glass-panel flex w-full flex-col gap-4 p-6 md:p-8"
      autoComplete="off"
    >
      <div className="flex items-center justify-between">
        <h2 className="section-title">Create attendance event</h2>
        <span className="text-xs font-medium uppercase tracking-[0.35em] text-cyan-300/80">
          Admin
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="text-sm text-slate-300" htmlFor="name">
            Event name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Company All Hands"
            {...register("name")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          {errors.name && <p className="mt-1 text-sm text-rose-400">{errors.name.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="text-sm text-slate-300" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="Agenda, location, or reminders for team members."
            {...register("description")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          {errors.description && <p className="mt-1 text-sm text-rose-400">{errors.description.message}</p>}
        </div>

        <div>
          <label className="text-sm text-slate-300" htmlFor="startTime">
            Start time
          </label>
          <input
            id="startTime"
            type="datetime-local"
            {...register("startTime")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          {errors.startTime && <p className="mt-1 text-sm text-rose-400">{errors.startTime.message}</p>}
        </div>

        <div>
          <label className="text-sm text-slate-300" htmlFor="endTime">
            End time (optional)
          </label>
          <input
            id="endTime"
            type="datetime-local"
            {...register("endTime")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          {errors.endTime && <p className="mt-1 text-sm text-rose-400">{errors.endTime.message}</p>}
        </div>
      </div>

      {formError && <p className="text-sm text-rose-400">{formError}</p>}

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
        >
          {isSubmitting ? "Creating…" : "Create event"}
        </button>
      </div>
    </form>
  );
}
