import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET(_: Request, context: { params: Promise<{ token: string }> }) {
  try {
    await requireUser();
    const { token } = await context.params;

    const event = await prisma.event.findUnique({
      where: { qrToken: token },
      select: {
        id: true,
        name: true,
        description: true,
        startTime: true,
        endTime: true,
        qrToken: true,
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
    console.error("[EVENT_BY_TOKEN_GET]", error);
    return NextResponse.json({ message: "Unexpected server error" }, { status: 500 });
  }
}
