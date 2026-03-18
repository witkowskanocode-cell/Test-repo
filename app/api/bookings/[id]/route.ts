import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { trip: true, user: { select: { id: true, name: true, email: true } } },
    });

    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (booking.userId !== session.user.id && company?.id !== booking.trip.companyId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(booking);
  } catch {
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { status } = await req.json();

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { trip: { include: { company: true } } },
    });
    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOwner = booking.userId === session.user.id;
    const isCompany = booking.trip.company.userId === session.user.id;

    if (!isOwner && !isCompany) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.booking.update({ where: { id }, data: { status } });

    if (status === "CANCELLED" && booking.status !== "CANCELLED") {
      await prisma.trip.update({
        where: { id: booking.tripId },
        data: { currentBookings: { decrement: booking.participants } },
      });
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
