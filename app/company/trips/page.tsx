import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice, formatDateRange, getCategoryBySlug } from "@/lib/utils";
import DeleteTripButton from "./DeleteTripButton";

export default async function CompanyTripsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "COMPANY") redirect("/dashboard");

  const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
  if (!company) redirect("/register-company");

  const trips = await prisma.trip.findMany({
    where: { companyId: company.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Manage Trips</h1>
          <p className="text-gray-500 mt-1">{trips.length} trip{trips.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/company/trips/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full font-semibold transition-colors flex items-center gap-2">
          <span>+</span> New Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🗺️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No trips yet</h2>
          <p className="text-gray-500 mb-6">Create your first group trip experience.</p>
          <Link href="/company/trips/new" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full font-semibold transition-colors">
            Add Your First Trip
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Trip</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Category</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Dates</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Price</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Spots</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-700">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {trips.map((trip) => {
                  const cat = getCategoryBySlug(trip.category);
                  return (
                    <tr key={trip.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900 max-w-[200px] truncate">{trip.title}</div>
                        <div className="text-xs text-gray-400">📍 {trip.location}</div>
                      </td>
                      <td className="px-5 py-4">
                        {cat && <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${cat.color}`}>{cat.emoji} {cat.label}</span>}
                      </td>
                      <td className="px-5 py-4 text-gray-600 whitespace-nowrap">{formatDateRange(trip.startDate, trip.endDate)}</td>
                      <td className="px-5 py-4 font-semibold text-gray-900">{formatPrice(trip.price)}</td>
                      <td className="px-5 py-4 text-gray-600">{trip.currentBookings}/{trip.maxParticipants}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          trip.status === "ACTIVE" ? "bg-green-100 text-green-800" :
                          trip.status === "DRAFT" ? "bg-yellow-100 text-yellow-800" :
                          "bg-gray-100 text-gray-700"
                        }`}>{trip.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link href={`/trips/${trip.id}`} className="text-gray-500 hover:text-indigo-600 text-xs">View</Link>
                          <Link href={`/company/trips/${trip.id}/edit`} className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold">Edit</Link>
                          <DeleteTripButton tripId={trip.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
