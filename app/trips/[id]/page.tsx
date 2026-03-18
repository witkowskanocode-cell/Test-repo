import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import BookingForm from "@/components/BookingForm";
import CategoryBadge from "@/components/CategoryBadge";
import { formatPrice, formatDate, formatDateRange, tripDurationDays } from "@/lib/utils";

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
          coverUrl: true,
          description: true,
          location: true,
          email: true,
          phone: true,
          website: true,
        },
      },
    },
  });

  if (!trip) notFound();

  const spotsLeft = trip.maxParticipants - trip.currentBookings;
  const duration = tripDurationDays(trip.startDate, trip.endDate);
  const depositAmount = (trip.price * trip.depositPercent) / 100;
  const imageUrl = trip.imageUrl ?? `https://picsum.photos/seed/${trip.slug}/1200/600`;

  let gallery: string[] = [];
  if (trip.galleryUrls) {
    try {
      gallery = JSON.parse(trip.galleryUrls) as string[];
    } catch {
      gallery = [];
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-indigo-600">Home</Link>
        <span>/</span>
        <Link href="/trips" className="hover:text-indigo-600">Trips</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{trip.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Hero Image */}
          <div className="relative h-[420px] rounded-3xl overflow-hidden mb-6">
            <Image
              src={imageUrl}
              alt={trip.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6">
              <CategoryBadge slug={trip.category} size="lg" />
            </div>
          </div>

          {/* Gallery */}
          {gallery.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              {gallery.slice(0, 3).map((url, i) => (
                <div key={i} className="relative h-32 rounded-xl overflow-hidden">
                  <Image src={url} alt="" fill className="object-cover" sizes="200px" />
                </div>
              ))}
            </div>
          )}

          {/* Title & Key Info */}
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">{trip.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <span>📍</span> {trip.location}, {trip.country}
              </span>
              <span className="flex items-center gap-1.5">
                <span>📅</span> {formatDateRange(trip.startDate, trip.endDate)}
              </span>
              <span className="flex items-center gap-1.5">
                <span>⏱️</span> {duration} days
              </span>
              <span className="flex items-center gap-1.5">
                <span>👥</span> {trip.targetGroup}
              </span>
              <span className={`flex items-center gap-1.5 font-semibold ${spotsLeft < 5 ? "text-red-600" : "text-green-600"}`}>
                <span>🎯</span> {spotsLeft} spots left
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">About This Trip</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{trip.description}</p>
          </div>

          {/* Program */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Program & Itinerary</h2>
            <div className="text-gray-700 leading-relaxed whitespace-pre-line">{trip.program}</div>
          </div>

          {/* Includes / Excludes */}
          {(trip.includes || trip.excludes) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {trip.includes && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
                  <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                    <span>✅</span> What&apos;s Included
                  </h3>
                  <ul className="space-y-1.5">
                    {trip.includes.split("\n").map((item, i) => (
                      <li key={i} className="text-sm text-green-800 flex items-start gap-2">
                        <span className="mt-0.5 text-green-600">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {trip.excludes && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
                  <h3 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                    <span>❌</span> Not Included
                  </h3>
                  <ul className="space-y-1.5">
                    {trip.excludes.split("\n").map((item, i) => (
                      <li key={i} className="text-sm text-red-800 flex items-start gap-2">
                        <span className="mt-0.5 text-red-500">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Company Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">About the Organizer</h2>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-700 flex-shrink-0 overflow-hidden">
                {trip.company.logoUrl ? (
                  <Image src={trip.company.logoUrl} alt={trip.company.name} width={64} height={64} className="object-cover" />
                ) : (
                  trip.company.name[0]
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg text-gray-900">{trip.company.name}</h3>
                <p className="text-sm text-gray-500 mb-2">📍 {trip.company.location}</p>
                <p className="text-gray-600 text-sm">{trip.company.description}</p>
                {(trip.company.email || trip.company.phone || trip.company.website) && (
                  <div className="flex flex-wrap gap-3 mt-3">
                    {trip.company.email && (
                      <a href={`mailto:${trip.company.email}`} className="text-indigo-600 text-sm hover:underline">
                        ✉️ {trip.company.email}
                      </a>
                    )}
                    {trip.company.phone && (
                      <a href={`tel:${trip.company.phone}`} className="text-indigo-600 text-sm hover:underline">
                        📞 {trip.company.phone}
                      </a>
                    )}
                    {trip.company.website && (
                      <a href={trip.company.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline">
                        🌐 Website
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-4">
            {/* Price Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="text-3xl font-black text-indigo-700 mb-1">
                {formatPrice(trip.price)}
                <span className="text-sm font-normal text-gray-500 ml-2">/ person</span>
              </div>
              <div className="text-sm text-gray-600 mb-4">
                Deposit: <strong className="text-gray-900">{formatPrice(depositAmount)}</strong> ({trip.depositPercent}%)
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-gray-500 text-xs">Start</p>
                  <p className="font-semibold text-gray-900">{formatDate(trip.startDate)}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-gray-500 text-xs">End</p>
                  <p className="font-semibold text-gray-900">{formatDate(trip.endDate)}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-gray-500 text-xs">Duration</p>
                  <p className="font-semibold text-gray-900">{duration} days</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-gray-500 text-xs">Difficulty</p>
                  <p className="font-semibold text-gray-900 capitalize">{trip.difficulty}</p>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full"
                  style={{ width: `${(trip.currentBookings / trip.maxParticipants) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mb-4">
                {trip.currentBookings} / {trip.maxParticipants} spots booked
              </p>
            </div>

            <BookingForm
              trip={{
                id: trip.id,
                price: trip.price,
                depositPercent: trip.depositPercent,
                maxParticipants: trip.maxParticipants,
                currentBookings: trip.currentBookings,
                title: trip.title,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
