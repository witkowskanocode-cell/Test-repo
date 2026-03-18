import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default async function CompanyDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "COMPANY") redirect("/dashboard");

  const company = await prisma.company.findUnique({
    where: { userId: session.user.id },
    include: {
      trips: {
        include: { _count: { select: { bookings: true } } },
        orderBy: { startDate: "asc" },
      },
    },
  });

  if (!company) redirect("/register-company");

  const totalBookings = await prisma.booking.count({
    where: { trip: { companyId: company.id } },
  });

  const revenue = await prisma.booking.aggregate({
    where: { trip: { companyId: company.id }, status: { in: ["CONFIRMED", "COMPLETED"] } },
    _sum: { depositAmount: true },
  });

  const activeTrips = company.trips.filter((t) => t.status === "ACTIVE").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">{company.name}</h1>
          <p className="text-gray-500 mt-1">Welcome back, {session.user.name}!</p>
        </div>
        <Link
          href="/company/trips/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full font-semibold transition-colors flex items-center gap-2"
        >
          <span>+</span> Add New Trip
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Active Trips", value: activeTrips, emoji: "🗺️", color: "bg-indigo-50 text-indigo-700" },
          { label: "Total Bookings", value: totalBookings, emoji: "🎟️", color: "bg-green-50 text-green-700" },
          { label: "Total Trips", value: company.trips.length, emoji: "📅", color: "bg-purple-50 text-purple-700" },
          { label: "Deposit Revenue", value: formatPrice(revenue._sum.depositAmount ?? 0), emoji: "💰", color: "bg-amber-50 text-amber-700" },
        ].map(({ label, value, emoji, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl mb-3 ${color}`}>
              {emoji}
            </div>
            <p className="text-2xl font-black text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {[
          { href: "/company/trips", label: "Manage Trips", desc: "Add, edit, and manage your trips", emoji: "🗺️" },
          { href: "/company/bookings", label: "View Bookings", desc: "Confirm or cancel incoming bookings", emoji: "📋" },
          { href: "/company/profile", label: "Edit Profile", desc: "Update your company information", emoji: "⚙️" },
        ].map(({ href, label, desc, emoji }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
          >
            <div className="text-3xl mb-2">{emoji}</div>
            <h3 className="font-bold text-gray-900 group-hover:text-indigo-700 transition-colors">{label}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent Trips */}
      {company.trips.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Your Trips</h2>
            <Link href="/company/trips" className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
              View all →
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Trip</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700 hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700 hidden md:table-cell">Price</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Bookings</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {company.trips.slice(0, 5).map((trip) => (
                  <tr key={trip.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900 max-w-[200px] truncate">{trip.title}</td>
                    <td className="px-5 py-4 text-gray-500 hidden md:table-cell capitalize">{trip.category}</td>
                    <td className="px-5 py-4 text-gray-700 hidden md:table-cell">{formatPrice(trip.price)}</td>
                    <td className="px-5 py-4 text-gray-700">{trip.currentBookings}/{trip.maxParticipants}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        trip.status === "ACTIVE" ? "bg-green-100 text-green-800" :
                        trip.status === "DRAFT" ? "bg-yellow-100 text-yellow-800" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {trip.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/company/trips/${trip.id}/edit`} className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold">
                        Edit
                      </Link>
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
