import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Role } from "@prisma/client";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string(),
});

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireUser([Role.ADMIN]);
    const { id } = paramsSchema.parse(await context.params);

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        checkIns: {
          orderBy: { timestamp: "desc" },
          include: {
            user: { select: { id: true, name: true, email: true, role: true } },
          },
        },
        _count: { select: { checkIns: true } },
      },
    });

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ event });
  } catch (error) {
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if ((error as Error).message === "FORBIDDEN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    console.error("[EVENT_DETAIL_GET]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}
