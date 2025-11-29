import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Role } from "@prisma/client";
import { z } from "zod";

const createEventSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().max(500).optional().nullable(),
  startTime: z.string().transform((value) => new Date(value)),
  endTime: z
    .string()
    .optional()
    .nullable()
    .transform((value) => (value ? new Date(value) : null)),
});

export async function GET() {
  try {
    await requireUser([Role.ADMIN]);

    const events = await prisma.event.findMany({
      orderBy: { startTime: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        _count: { select: { checkIns: true } },
      },
    });

    return NextResponse.json({ events });
  } catch (error) {
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if ((error as Error).message === "FORBIDDEN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    console.error("[EVENTS_GET]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser([Role.ADMIN]);
    const body = await request.json();
    const { name, description, startTime, endTime } = createEventSchema.parse(body);

    const event = await prisma.event.create({
      data: {
        name,
        description: description ?? undefined,
        startTime,
        endTime: endTime ?? undefined,
        createdById: user.id,
        qrToken: crypto.randomUUID(),
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid request", issues: error.flatten() }, { status: 400 });
    }
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if ((error as Error).message === "FORBIDDEN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    console.error("[EVENTS_POST]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}
