"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";

interface BookingFormProps {
  trip: {
    id: string;
    price: number;
    depositPercent: number;
    maxParticipants: number;
    currentBookings: number;
    title: string;
  };
}

export default function BookingForm({ trip }: BookingFormProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [participants, setParticipants] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const spotsLeft = trip.maxParticipants - trip.currentBookings;
  const totalAmount = trip.price * participants;
  const depositAmount = (totalAmount * trip.depositPercent) / 100;
  const remainingAmount = totalAmount - depositAmount;

  if (status === "unauthenticated") {
    return (
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 text-center">
        <p className="text-indigo-900 font-semibold mb-2">Ready to book?</p>
        <p className="text-sm text-indigo-700 mb-4">Sign in to book this trip.</p>
        <button
          onClick={() => router.push(`/login?callbackUrl=/trips/${trip.id}`)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-semibold transition-colors"
        >
          Login to Book
        </button>
      </div>
    );
  }

  if (session?.user.role === "COMPANY") {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
        <p className="text-amber-800 text-sm">Company accounts cannot book trips.</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <h3 className="text-green-800 font-bold text-lg mb-1">Booking Confirmed!</h3>
        <p className="text-green-700 text-sm mb-4">
          Deposit of {formatPrice(depositAmount)} has been paid.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-full font-semibold transition-colors"
        >
          View My Bookings
        </button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id, participants, notes }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Booking failed");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Book This Trip</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Number of Participants
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setParticipants(Math.max(1, participants - 1))}
              className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center font-bold text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors"
            >
              −
            </button>
            <span className="text-xl font-bold text-gray-900 w-8 text-center">{participants}</span>
            <button
              type="button"
              onClick={() => setParticipants(Math.min(spotsLeft, participants + 1))}
              className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center font-bold text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors"
            >
              +
            </button>
            <span className="text-sm text-gray-500">(max {spotsLeft})</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Any special requirements or questions..."
            className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
          />
        </div>

        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{formatPrice(trip.price)} × {participants} person{participants > 1 ? "s" : ""}</span>
            <span className="font-medium">{formatPrice(totalAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-indigo-700 font-semibold">
              Deposit ({trip.depositPercent}%) — pay now
            </span>
            <span className="font-bold text-indigo-700">{formatPrice(depositAmount)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500 border-t border-gray-200 pt-2">
            <span>Remaining (pay later)</span>
            <span>{formatPrice(remainingAmount)}</span>
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || spotsLeft < 1}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white py-3 rounded-full font-bold transition-colors text-lg"
        >
          {loading ? "Processing..." : `Pay Deposit ${formatPrice(depositAmount)}`}
        </button>
      </form>
    </div>
  );
}
