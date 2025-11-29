"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Role } from "@prisma/client";

const roleOptions = ["EMPLOYEE", "ADMIN"] as const satisfies readonly Role[];

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please provide a valid email."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase character.")
    .regex(/[0-9]/, "Include at least one digit."),
  role: z.enum(roleOptions),
});

type FormValues = z.infer<typeof schema>;

export function CreateUserForm() {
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
      email: "",
      password: "",
      role: "EMPLOYEE",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const response = await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setFormError(payload.message ?? "Unable to create user.");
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
        <h2 className="section-title">Invite teammate</h2>
        <span className="text-xs font-medium uppercase tracking-[0.35em] text-emerald-300/80">
          Directory
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm text-slate-300" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Alex Rivera"
            {...register("name")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          />
          {errors.name && <p className="mt-1 text-sm text-rose-400">{errors.name.message}</p>}
        </div>

        <div>
          <label className="text-sm text-slate-300" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="alex@company.com"
            {...register("email")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          />
          {errors.email && <p className="mt-1 text-sm text-rose-400">{errors.email.message}</p>}
        </div>

        <div>
          <label className="text-sm text-slate-300" htmlFor="password">
            Temporary password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Secure temporary password"
            {...register("password")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          />
          {errors.password && <p className="mt-1 text-sm text-rose-400">{errors.password.message}</p>}
        </div>

        <div>
          <label className="text-sm text-slate-300" htmlFor="role">
            Role
          </label>
          <select
            id="role"
            {...register("role")}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          >
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role === "ADMIN" ? "Admin" : "Employee"}
              </option>
            ))}
          </select>
          {errors.role && <p className="mt-1 text-sm text-rose-400">{errors.role.message}</p>}
        </div>
      </div>

      {formError && <p className="text-sm text-rose-400">{formError}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-400/20 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
        >
          {isSubmitting ? "Creating…" : "Create account"}
        </button>
      </div>
    </form>
  );
}
