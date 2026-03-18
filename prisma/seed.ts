import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  const password = await bcrypt.hash("password123", 12);

  const user1 = await prisma.user.upsert({
    where: { email: "company1@test.com" },
    update: {},
    create: {
      name: "Marek Wiśniewski",
      email: "company1@test.com",
      password,
      role: "COMPANY",
      company: {
        create: {
          name: "Atlantic Surf Poland",
          slug: "atlantic-surf-poland",
          description:
            "We are Poland's leading surf travel company. Since 2015, we have been organizing group surf trips to the best waves in Europe and beyond. Our experienced coaches and small groups guarantee personal attention and rapid progress.",
          email: "info@atlanticsurf.pl",
          phone: "+48 501 234 567",
          website: "https://atlanticsurf.pl",
          location: "Gdańsk, Poland",
          categories: "surf,kite,diving",
          logoUrl: "https://picsum.photos/seed/company1/200/200",
          coverUrl: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&q=80",
        },
      },
    },
    include: { company: true },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "company2@test.com" },
    update: {},
    create: {
      name: "Anna Kowalska",
      email: "company2@test.com",
      password,
      role: "COMPANY",
      company: {
        create: {
          name: "Alpine Adventures",
          slug: "alpine-adventures",
          description:
            "Your mountain sports experts. We organize premium snowboarding, skiing, climbing, and hiking trips across the Alps, Tatry, and Dolomites. Small groups, expert guides, unforgettable experiences.",
          email: "hello@alpineadventures.eu",
          phone: "+48 600 987 654",
          website: "https://alpineadventures.eu",
          location: "Zakopane, Poland",
          categories: "snowboard,climbing,cycling,horse",
          logoUrl: "https://picsum.photos/seed/company2/200/200",
          coverUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=1200&q=80",
        },
      },
    },
    include: { company: true },
  });

  const user3 = await prisma.user.upsert({
    where: { email: "user@test.com" },
    update: {},
    create: {
      name: "Tomasz Nowak",
      email: "user@test.com",
      password,
      role: "USER",
    },
  });

  console.log("Created users:", user1.email, user2.email, user3.email);

  const company1 = user1.company!;
  const company2 = user2.company!;

  const trips = [
    {
      companyId: company1.id,
      title: "7-Day Surf Camp Lanzarote",
      slug: "7-day-surf-camp-lanzarote",
      description:
        "Escape to the volcanic paradise of Lanzarote for a week of surfing, sun, and community. Suitable for all levels from complete beginners to intermediate surfers. Stay in a beautiful surf house right by the beach.",
      category: "surf",
      location: "Lanzarote",
      country: "Spain",
      imageUrl: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&q=80",
      galleryUrls: JSON.stringify([
        "https://images.unsplash.com/photo-1531722569936-825d4eabb26b?w=800&q=80",
        "https://images.unsplash.com/photo-1560807707-8cc77767d783?w=800&q=80",
        "https://images.unsplash.com/photo-1455581002873-df1f4da4d35b?w=800&q=80",
      ]),
      startDate: new Date("2025-07-05"),
      endDate: new Date("2025-07-12"),
      price: 1290,
      depositPercent: 30,
      maxParticipants: 12,
      targetGroup: "All levels welcome",
      program: "Day 1: Arrival, welcome dinner, safety briefing\nDay 2-6: Daily surf sessions (morning & afternoon), theory classes, free evenings\nDay 7: Final surf session, farewell BBQ, departure",
      includes: "Airport transfers\n6 nights accommodation\nBreakfast & dinner daily\n10h surf instruction\nSurf equipment rental\nVideo analysis sessions",
      excludes: "Flights\nTravel insurance\nLunches\nPersonal expenses",
      difficulty: "beginner",
      status: "ACTIVE" as const,
    },
    {
      companyId: company1.id,
      title: "Kitesurfing Intensive Tarifa",
      slug: "kitesurfing-intensive-tarifa",
      description:
        "Tarifa is the wind capital of Europe — the perfect place to learn kitesurfing or advance your skills. Join our 5-day intensive course with IKO-certified instructors.",
      category: "kite",
      location: "Tarifa",
      country: "Spain",
      imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80",
      startDate: new Date("2025-08-10"),
      endDate: new Date("2025-08-15"),
      price: 980,
      depositPercent: 25,
      maxParticipants: 8,
      targetGroup: "Beginners & intermediate",
      program: "Day 1: Theory, safety, beach training\nDay 2-3: Water sessions, body dragging, board control\nDay 4-5: Independent riding, tricks basics, review",
      includes: "4 nights accommodation\nBreakfast\nKite equipment\nIKO instruction\nInsurance during lessons",
      excludes: "Flights\nDinner\nPersonal travel insurance",
      difficulty: "beginner",
      status: "ACTIVE" as const,
    },
    {
      companyId: company1.id,
      title: "Scuba Diving Liveaboard Red Sea",
      slug: "scuba-diving-liveaboard-red-sea",
      description:
        "Dive into the crystal-clear waters of the Red Sea on a 7-day liveaboard adventure. Explore legendary dive sites like the Thistlegorm wreck, Ras Mohammed, and Brothers Islands.",
      category: "diving",
      location: "Hurghada",
      country: "Egypt",
      imageUrl: "https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=1200&q=80",
      startDate: new Date("2025-10-18"),
      endDate: new Date("2025-10-25"),
      price: 1850,
      depositPercent: 30,
      maxParticipants: 16,
      targetGroup: "Open Water certified divers",
      program: "Day 1: Embarkation, equipment check, first night dive\nDay 2-6: 3-4 dives daily at various sites\nDay 7: Final dive, disembarkation",
      includes: "7 nights liveaboard\nAll meals on board\nUnlimited diving (tanks, weights)\nGuided dives\nNight dives",
      excludes: "Flights to Hurghada\nDiving equipment (rental available)\nSoft drinks & alcohol\nDive permit fees",
      difficulty: "intermediate",
      status: "ACTIVE" as const,
    },
    {
      companyId: company1.id,
      title: "Yoga & Surf Retreat Algarve",
      slug: "yoga-surf-retreat-algarve",
      description:
        "Combine the power of ocean surfing with the serenity of yoga practice. Spend 8 days in the stunning Algarve coastline — morning yoga, afternoon surfing, evening meditation.",
      category: "yoga",
      location: "Sagres, Algarve",
      country: "Portugal",
      imageUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&q=80",
      startDate: new Date("2025-09-06"),
      endDate: new Date("2025-09-14"),
      price: 1490,
      depositPercent: 30,
      maxParticipants: 14,
      targetGroup: "Open to all, no experience needed",
      program: "Daily schedule:\n07:00 Morning yoga (90 min)\n09:00 Breakfast\n10:30 Surf session\n13:00 Lunch\n15:30 Free time / beach\n18:00 Sunset yoga or meditation\n19:30 Dinner & social time",
      includes: "7 nights boutique accommodation\nBreakfast & dinner\nYoga classes\nSurf lessons & board rental\nAirport transfer",
      excludes: "Flights\nLunches\nPersonal expenses",
      difficulty: "all",
      status: "ACTIVE" as const,
    },
    {
      companyId: company2.id,
      title: "Snowboarding Week Dolomites",
      slug: "snowboarding-week-dolomites",
      description:
        "Experience the magic of the Italian Dolomites on a full week snowboarding adventure. Ski the legendary Sella Ronda circuit with expert guides and a group of like-minded riders.",
      category: "snowboard",
      location: "Val Gardena, Dolomiti",
      country: "Italy",
      imageUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=1200&q=80",
      startDate: new Date("2026-01-24"),
      endDate: new Date("2026-01-31"),
      price: 1680,
      depositPercent: 30,
      maxParticipants: 10,
      targetGroup: "Intermediate & advanced riders",
      program: "Day 1: Transfer from Venice, equipment fitting, orientation ride\nDay 2-6: Full day riding, guided freeride sessions, apres-ski\nDay 7: Final morning ride, transfer to Venice airport",
      includes: "6 nights mountain apartment\nBreakfast\n6-day ski pass (Dolomiti Superski)\nGuided sessions\nApres-ski events",
      excludes: "Flights\nLunch on slopes\nSnowboard rental (available)\nTravel insurance",
      difficulty: "intermediate",
      status: "ACTIVE" as const,
    },
    {
      companyId: company2.id,
      title: "Rock Climbing Camp Meteora",
      slug: "rock-climbing-camp-meteora",
      description:
        "Climb the iconic rock pillars of Meteora — one of the most spectacular climbing destinations in Europe. Combine world-class routes with visits to ancient monasteries perched above the clouds.",
      category: "climbing",
      location: "Meteora, Thessaly",
      country: "Greece",
      imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=80",
      startDate: new Date("2025-05-10"),
      endDate: new Date("2025-05-17"),
      price: 1120,
      depositPercent: 25,
      maxParticipants: 8,
      targetGroup: "Minimum 6b sport climbing ability",
      program: "Day 1: Arrival Thessaloniki, transfer to Meteora\nDay 2-6: Climbing sessions (morning & afternoon), route selection by level\nDay 7: Easy half-day tour, return to Thessaloniki",
      includes: "6 nights guesthouse\nBreakfast\nGuided climbing sessions\nRopes & group gear\nTransfers in Greece",
      excludes: "Flights\nPersonal climbing gear\nDinner\nTravel insurance",
      difficulty: "advanced",
      status: "ACTIVE" as const,
    },
    {
      companyId: company2.id,
      title: "E-Bike Alpine Tour Tatry",
      slug: "e-bike-alpine-tour-tatry",
      description:
        "Discover the breathtaking Tatra Mountains on e-bikes. This 5-day tour takes you through mountain passes, lakeside paths, and charming Zakopane-style villages.",
      category: "cycling",
      location: "Zakopane, Tatry",
      country: "Poland",
      imageUrl: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?w=1200&q=80",
      startDate: new Date("2025-06-14"),
      endDate: new Date("2025-06-19"),
      price: 890,
      depositPercent: 30,
      maxParticipants: 12,
      targetGroup: "All fitness levels (e-bikes help!)",
      program: "Day 1: Arrival Zakopane, bike fitting & orientation ride\nDay 2: Tatra Valley Loop (45km)\nDay 3: Slovak border ride, Morskie Oko lake\nDay 4: Pieniny Gorge trail (50km)\nDay 5: Final ride, farewell dinner",
      includes: "4 nights mountain lodge\nBreakfast & dinner\nE-bike rental for full tour\nHelmets & safety gear\nSAG vehicle",
      excludes: "Transport to Zakopane\nLunches\nPersonal expenses",
      difficulty: "all",
      status: "ACTIVE" as const,
    },
    {
      companyId: company2.id,
      title: "Horse Riding Bieszczady Adventure",
      slug: "horse-riding-bieszczady-adventure",
      description:
        "Explore the wild Bieszczady mountains on horseback — the last great wilderness in Poland. Ride through ancient forests, open meadows, and hidden valleys with herds of wild bison.",
      category: "horse",
      location: "Ustrzyki Dolne, Bieszczady",
      country: "Poland",
      imageUrl: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1200&q=80",
      startDate: new Date("2025-08-23"),
      endDate: new Date("2025-08-28"),
      price: 760,
      depositPercent: 30,
      maxParticipants: 8,
      targetGroup: "Beginner & intermediate riders",
      program: "Day 1: Welcome, meet the horses, paddock exercises\nDay 2-4: Full day trail rides (4-6h in saddle), camping picnics\nDay 5: Advanced trail, bison safari opportunity\nDay 6: Farewell breakfast & departure",
      includes: "5 nights eco-lodge\nAll meals\nHorse & equipment\nGuided rides\nWelcome bonfire",
      excludes: "Transport to Bieszczady\nAlcohol\nPersonal expenses",
      difficulty: "beginner",
      status: "ACTIVE" as const,
    },
  ];

  for (const tripData of trips) {
    await prisma.trip.upsert({
      where: { slug: tripData.slug },
      update: {},
      create: tripData,
    });
  }

  console.log(`Created ${trips.length} trips`);

  // Create a sample booking
  const surfTrip = await prisma.trip.findUnique({ where: { slug: "7-day-surf-camp-lanzarote" } });
  if (surfTrip) {
    const existingBooking = await prisma.booking.findFirst({
      where: { userId: user3.id, tripId: surfTrip.id },
    });
    if (!existingBooking) {
      await prisma.booking.create({
        data: {
          userId: user3.id,
          tripId: surfTrip.id,
          participants: 2,
          totalAmount: surfTrip.price * 2,
          depositAmount: (surfTrip.price * 2 * surfTrip.depositPercent) / 100,
          depositPaid: true,
          status: "CONFIRMED",
        },
      });
      await prisma.trip.update({
        where: { id: surfTrip.id },
        data: { currentBookings: { increment: 2 } },
      });
      console.log("Created sample booking for user@test.com");
    }
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
