import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const bookings = await prisma.booking.findMany({
      where: { userId: session.user.id },
      include: {
        trip: {
          include: {
            company: { select: { name: true, slug: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch {
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { tripId, participants, notes } = await req.json();

    const trip = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) return NextResponse.json({ error: "Trip not found" }, { status: 404 });

    if (trip.currentBookings + participants > trip.maxParticipants) {
      return NextResponse.json({ error: "Not enough spots available" }, { status: 400 });
    }

    const totalAmount = trip.price * participants;
    const depositAmount = (totalAmount * trip.depositPercent) / 100;

    const booking = await prisma.booking.create({
      data: {
        userId: session.user.id,
        tripId,
        participants,
        totalAmount,
        depositAmount,
        depositPaid: true,
        status: "CONFIRMED",
        notes,
      },
    });

    await prisma.trip.update({
      where: { id: tripId },
      data: { currentBookings: { increment: participants } },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
