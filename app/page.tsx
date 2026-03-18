import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import TripCard from "@/components/TripCard";
import { CATEGORIES } from "@/lib/utils";
import type { Trip, Company } from "@prisma/client";

type TripWithCompany = Trip & { company: Pick<Company, "name" | "slug" | "logoUrl"> };

async function getFeaturedTrips(): Promise<TripWithCompany[]> {
  return prisma.trip.findMany({
    where: { status: "ACTIVE" },
    include: { company: { select: { name: true, slug: true, logoUrl: true } } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
}

export default async function HomePage() {
  const featuredTrips = await getFeaturedTrips();

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80"
            alt="Adventure travel"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 via-purple-900/60 to-black/50" />
        </div>

        <div className="relative z-10 text-center text-white px-4 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-5 py-2 text-sm font-medium mb-8">
            <span>🌍</span>
            <span>Find your tribe, explore the world</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Themed Group
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
              Travel Experiences
            </span>
          </h1>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect with like-minded adventurers. From surf camps to yoga retreats,
            horse riding to snowboarding — find your perfect group trip.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/trips"
              className="bg-white text-indigo-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-indigo-50 transition-colors shadow-lg"
            >
              Explore All Trips
            </Link>
            <Link
              href="/register-company"
              className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-colors backdrop-blur-sm"
            >
              List Your Trips
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-0 right-0 flex justify-center">
          <div className="animate-bounce text-white/70">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-indigo-700 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-8 text-center text-white">
            <div>
              <p className="text-4xl font-black">10+</p>
              <p className="text-indigo-200 text-sm mt-1">Trip Categories</p>
            </div>
            <div>
              <p className="text-4xl font-black">500+</p>
              <p className="text-indigo-200 text-sm mt-1">Happy Travelers</p>
            </div>
            <div>
              <p className="text-4xl font-black">20+</p>
              <p className="text-indigo-200 text-sm mt-1">Destinations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black text-gray-900 mb-3">Choose Your Adventure</h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Every trip is designed around a shared passion. Find yours.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/trips?category=${cat.slug}`}
              className="group flex flex-col items-center p-4 rounded-2xl bg-white hover:shadow-lg border border-gray-100 hover:border-indigo-200 transition-all hover:-translate-y-1"
            >
              <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                {cat.emoji}
              </span>
              <span className="text-sm font-semibold text-gray-700 text-center leading-tight">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Trips */}
      {featuredTrips.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-4xl font-black text-gray-900 mb-2">Featured Trips</h2>
                <p className="text-gray-500">Handpicked experiences you&apos;ll love</p>
              </div>
              <Link
                href="/trips"
                className="hidden md:inline-flex items-center gap-2 text-indigo-700 font-semibold hover:text-indigo-900 transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
            <div className="text-center mt-10 md:hidden">
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 text-indigo-700 font-semibold"
              >
                View all trips →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-black text-gray-900 mb-3">How It Works</h2>
          <p className="text-gray-500 text-lg">Book your dream trip in 3 simple steps</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { step: "01", emoji: "🔍", title: "Discover", desc: "Browse trips by category, destination, or dates. Find the experience that speaks to you." },
            { step: "02", emoji: "✅", title: "Book with Deposit", desc: "Secure your spot with just a small deposit (typically 30%). Pay the rest closer to departure." },
            { step: "03", emoji: "🎒", title: "Pack & Go", desc: "Show up, meet your tribe, and dive into the adventure of a lifetime." },
          ].map(({ step, emoji, title, desc }) => (
            <div key={step} className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 text-3xl mb-4">
                {emoji}
              </div>
              <div className="text-xs font-black text-indigo-400 mb-1 tracking-widest uppercase">{step}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black mb-4">Running Group Trips?</h2>
          <p className="text-indigo-200 text-lg mb-8 max-w-xl mx-auto">
            Join TribeTrip as a company. List your themed group experiences and reach thousands of
            adventure-hungry travelers.
          </p>
          <Link
            href="/register-company"
            className="inline-flex items-center gap-2 bg-white text-indigo-700 px-8 py-4 rounded-full font-bold text-lg hover:bg-indigo-50 transition-colors shadow-lg"
          >
            Get Started Free →
          </Link>
        </div>
      </section>
    </div>
  );
}
