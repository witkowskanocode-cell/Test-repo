import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import BookingStatusButton from "./BookingStatusButton";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  COMPLETED: "bg-gray-100 text-gray-700",
};

export default async function CompanyBookingsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "COMPANY") redirect("/dashboard");

  const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
  if (!company) redirect("/register-company");

  const bookings = await prisma.booking.findMany({
    where: { trip: { companyId: company.id } },
    include: {
      trip: { select: { title: true, startDate: true, endDate: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Booking Management</h1>
        <p className="text-gray-500 mt-1">{bookings.length} total booking{bookings.length !== 1 ? "s" : ""}</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🎟️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No bookings yet</h2>
          <p className="text-gray-500">Bookings will appear here once travelers reserve your trips.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Traveler</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Trip</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Dates</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Participants</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Amount</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Booked</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900">{booking.user.name}</div>
                      <div className="text-xs text-gray-400">{booking.user.email}</div>
                    </td>
                    <td className="px-5 py-4 max-w-[180px]">
                      <div className="font-medium text-gray-900 truncate">{booking.trip.title}</div>
                    </td>
                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap text-xs">
                      {formatDate(booking.trip.startDate)} – {formatDate(booking.trip.endDate)}
                    </td>
                    <td className="px-5 py-4 text-center text-gray-700">{booking.participants}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-gray-900">{formatPrice(booking.totalAmount)}</div>
                      <div className="text-xs text-green-600">Deposit: {formatPrice(booking.depositAmount)}</div>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">{formatDate(booking.createdAt)}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status] ?? ""}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <BookingStatusButton bookingId={booking.id} currentStatus={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
