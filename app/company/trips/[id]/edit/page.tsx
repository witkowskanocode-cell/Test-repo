import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TripForm from "../../TripForm";

export default async function EditTripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "COMPANY") redirect("/dashboard");

  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: { company: true },
  });

  if (!trip) notFound();
  if (trip.company.userId !== session.user.id) redirect("/company/trips");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black text-gray-900 mb-2">Edit Trip</h1>
      <p className="text-gray-500 mb-8">{trip.title}</p>
      <TripForm trip={trip} mode="edit" />
    </div>
  );
}
