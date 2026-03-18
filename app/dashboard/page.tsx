import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, formatDateRange } from "@/lib/utils";
import CategoryBadge from "@/components/CategoryBadge";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  COMPLETED: "bg-gray-100 text-gray-700",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role === "COMPANY") redirect("/company/dashboard");

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: {
      trip: {
        include: { company: { select: { name: true, slug: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">Welcome back, {session.user.name}!</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🏝️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No bookings yet</h2>
          <p className="text-gray-500 mb-6">Your next adventure is waiting!</p>
          <Link
            href="/trips"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full font-semibold transition-colors"
          >
            Explore Trips
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const imageUrl = booking.trip.imageUrl ?? `https://picsum.photos/seed/${booking.trip.slug}/400/250`;
            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col md:flex-row"
              >
                <div className="relative w-full md:w-48 h-36 md:h-auto flex-shrink-0">
                  <Image
                    src={imageUrl}
                    alt={booking.trip.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 200px"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <Link
                          href={`/trips/${booking.tripId}`}
                          className="font-bold text-lg text-gray-900 hover:text-indigo-700 transition-colors"
                        >
                          {booking.trip.title}
                        </Link>
                        <p className="text-sm text-gray-500">{booking.trip.company.name}</p>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[booking.status] ?? "bg-gray-100 text-gray-700"}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                      <span>📅 {formatDateRange(booking.trip.startDate, booking.trip.endDate)}</span>
                      <span>👥 {booking.participants} participant{booking.participants > 1 ? "s" : ""}</span>
                      <CategoryBadge slug={booking.trip.category} size="sm" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs">Total</p>
                        <p className="font-bold text-gray-900">{formatPrice(booking.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Deposit paid</p>
                        <p className="font-bold text-green-700">{formatPrice(booking.depositAmount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Remaining</p>
                        <p className="font-bold text-orange-600">{formatPrice(booking.totalAmount - booking.depositAmount)}</p>
                      </div>
                    </div>
                    <Link
                      href={`/trips/${booking.tripId}`}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
                    >
                      View Trip →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
