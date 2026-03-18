import Link from "next/link";
import Image from "next/image";
import { formatPrice, formatDateRange, tripDurationDays, getCategoryBySlug } from "@/lib/utils";
import type { Trip, Company } from "@prisma/client";

type TripWithCompany = Trip & {
  company: Pick<Company, "name" | "slug" | "logoUrl">;
};

export default function TripCard({ trip }: { trip: TripWithCompany }) {
  const category = getCategoryBySlug(trip.category);
  const duration = tripDurationDays(trip.startDate, trip.endDate);
  const spotsLeft = trip.maxParticipants - trip.currentBookings;
  const imageUrl = trip.imageUrl ?? `https://picsum.photos/seed/${trip.slug}/800/500`;

  return (
    <Link href={`/trips/${trip.id}`} className="group block rounded-2xl overflow-hidden bg-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="relative h-52 overflow-hidden">
        <Image
          src={imageUrl}
          alt={trip.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          {category && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${category.color}`}>
              {category.emoji} {category.label}
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 text-white">
          <p className="text-xs font-medium opacity-90">
            📍 {trip.location}, {trip.country}
          </p>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 group-hover:text-indigo-700 transition-colors line-clamp-2">
          {trip.title}
        </h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{trip.description}</p>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <span>📅 {formatDateRange(trip.startDate, trip.endDate)}</span>
          <span className="font-medium">{duration} days</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-indigo-700">{formatPrice(trip.price)}</span>
            <span className="text-xs text-gray-500 ml-1">/ person</span>
          </div>
          <div className="text-right">
            <div className={`text-xs font-semibold ${spotsLeft < 5 ? "text-red-500" : "text-green-600"}`}>
              {spotsLeft} spots left
            </div>
            <div className="text-xs text-gray-400">of {trip.maxParticipants}</div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
          <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-xs font-bold text-indigo-700">
            {trip.company.name[0]}
          </div>
          <span className="text-xs text-gray-500">{trip.company.name}</span>
        </div>
      </div>
    </Link>
  );
}
