"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  bookingId: string;
  currentStatus: string;
}

export default function BookingStatusButton({ bookingId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(status: string) {
    setLoading(true);
    try {
      await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "CANCELLED" || currentStatus === "COMPLETED") {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {currentStatus === "PENDING" && (
        <button onClick={() => updateStatus("CONFIRMED")} disabled={loading}
          className="text-xs font-semibold text-green-600 hover:text-green-800 disabled:opacity-50">
          Confirm
        </button>
      )}
      {currentStatus === "CONFIRMED" && (
        <button onClick={() => updateStatus("COMPLETED")} disabled={loading}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50">
          Complete
        </button>
      )}
      <button onClick={() => updateStatus("CANCELLED")} disabled={loading}
        className="text-xs font-semibold text-red-500 hover:text-red-700 disabled:opacity-50">
        Cancel
      </button>
    </div>
  );
}
