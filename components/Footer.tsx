import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🌍</span>
              <span className="font-bold text-xl text-white">TribeTrip</span>
            </div>
            <p className="text-sm">
              Niche group travel experiences curated by passionate local experts.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/trips?category=surf" className="hover:text-white transition-colors">Surfing</Link></li>
              <li><Link href="/trips?category=yoga" className="hover:text-white transition-colors">Yoga & Wellness</Link></li>
              <li><Link href="/trips?category=snowboard" className="hover:text-white transition-colors">Snowboarding</Link></li>
              <li><Link href="/trips?category=climbing" className="hover:text-white transition-colors">Climbing</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">For Companies</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/register-company" className="hover:text-white transition-colors">List Your Trips</Link></li>
              <li><Link href="/company/dashboard" className="hover:text-white transition-colors">Company Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Account</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/login" className="hover:text-white transition-colors">Login</Link></li>
              <li><Link href="/register" className="hover:text-white transition-colors">Sign Up</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">My Bookings</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8 text-sm text-center">
          © 2025 TribeTrip. All rights reserved. Built with passion for adventure.
        </div>
      </div>
    </footer>
  );
}
