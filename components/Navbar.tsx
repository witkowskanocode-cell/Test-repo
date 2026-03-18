"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🌍</span>
            <span className="font-bold text-xl text-indigo-700">TribeTrip</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/trips" className="text-gray-600 hover:text-indigo-700 font-medium transition-colors">
              Explore Trips
            </Link>
            {session ? (
              <>
                {session.user.role === "COMPANY" ? (
                  <Link href="/company/dashboard" className="text-gray-600 hover:text-indigo-700 font-medium transition-colors">
                    Dashboard
                  </Link>
                ) : (
                  <Link href="/dashboard" className="text-gray-600 hover:text-indigo-700 font-medium transition-colors">
                    My Bookings
                  </Link>
                )}
                <div className="relative group">
                  <button className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-medium transition-colors">
                    <span className="w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </span>
                    {session.user.name}
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="text-gray-600 hover:text-indigo-700 font-medium transition-colors">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
          <Link href="/trips" className="block text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Explore Trips</Link>
          {session ? (
            <>
              {session.user.role === "COMPANY" ? (
                <Link href="/company/dashboard" className="block text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              ) : (
                <Link href="/dashboard" className="block text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>My Bookings</Link>
              )}
              <button onClick={() => signOut({ callbackUrl: "/" })} className="text-red-600 font-medium">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="block text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link href="/register" className="block text-indigo-600 font-medium" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
