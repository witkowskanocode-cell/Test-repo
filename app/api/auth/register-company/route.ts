import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, companyName, description, location, categories } =
      await req.json();

    if (!name || !email || !password || !companyName || !description || !location) {
      return NextResponse.json({ error: "All required fields must be filled" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);
    let slug = slugify(companyName);
    const existingSlug = await prisma.company.findUnique({ where: { slug } });
    if (existingSlug) slug = slug + "-" + Date.now();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: "COMPANY",
        company: {
          create: {
            name: companyName,
            slug,
            description,
            location,
            email,
            categories: categories ?? "",
          },
        },
      },
      include: { company: true },
    });

    return NextResponse.json(
      { id: user.id, name: user.name, email: user.email, companySlug: user.company?.slug },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
