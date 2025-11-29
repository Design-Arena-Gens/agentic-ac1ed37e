import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getCurrentSession } from "@/lib/session";
import { CheckInStatus, Role } from "@prisma/client";
import { z } from "zod";

const checkInSchema = z.object({
  eventToken: z.string().min(3),
  status: z.nativeEnum(CheckInStatus).optional(),
  location: z.string().max(120).optional(),
});

const listSchema = z.object({
  eventId: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const { eventId } = listSchema.parse({
      eventId: searchParams.get("eventId") ?? undefined,
    });

    const where =
      session.user.role === Role.ADMIN
        ? {
            ...(eventId ? { eventId } : {}),
          }
        : {
            userId: session.user.id,
            ...(eventId ? { eventId } : {}),
          };

    const checkIns = await prisma.checkIn.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, name: true, startTime: true } },
      },
      orderBy: { timestamp: "desc" },
    });

    return NextResponse.json({ checkIns });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid query parameters" }, { status: 400 });
    }
    console.error("[CHECK_INS_GET]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { eventToken, status, location } = checkInSchema.parse(body);

    const event = await prisma.event.findUnique({
      where: { qrToken: eventToken },
    });

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    if (event.endTime && event.endTime < new Date()) {
      return NextResponse.json({ message: "Event check-in window has closed" }, { status: 410 });
    }

    const existing = await prisma.checkIn.findFirst({
      where: {
        userId: user.id,
        eventId: event.id,
      },
    });

    if (existing) {
      return NextResponse.json({ message: "Already checked in for this event" }, { status: 409 });
    }

    const userAgent = request.headers.get("user-agent") ?? undefined;

    const checkIn = await prisma.checkIn.create({
      data: {
        userId: user.id,
        eventId: event.id,
        status: status ?? CheckInStatus.PRESENT,
        device: userAgent,
        location,
      },
      include: {
        event: true,
      },
    });

    return NextResponse.json({ checkIn }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid request", issues: error.flatten() }, { status: 400 });
    }
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    console.error("[CHECK_INS_POST]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}
