import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const location = searchParams.get("location");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "12");

    const where: Record<string, unknown> = { status: "ACTIVE" };
    if (category) where.category = category;
    if (location) where.location = { contains: location };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) (where.price as Record<string, number>).gte = parseFloat(minPrice);
      if (maxPrice) (where.price as Record<string, number>).lte = parseFloat(maxPrice);
    }
    if (startDate) where.startDate = { gte: new Date(startDate) };
    if (endDate) where.endDate = { lte: new Date(endDate) };

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
        where,
        include: { company: { select: { name: true, slug: true, logoUrl: true } } },
        orderBy: { startDate: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.trip.count({ where }),
    ]);

    return NextResponse.json({ trips, total, page, limit });
  } catch {
    return NextResponse.json({ error: "Failed to fetch trips" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const data = await req.json();
    const slug = slugify(data.title) + "-" + Date.now();

    const trip = await prisma.trip.create({
      data: {
        ...data,
        slug,
        companyId: company.id,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        price: parseFloat(data.price),
        depositPercent: parseInt(data.depositPercent ?? "30"),
        maxParticipants: parseInt(data.maxParticipants),
      },
    });

    return NextResponse.json(trip, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create trip" }, { status: 500 });
  }
}
