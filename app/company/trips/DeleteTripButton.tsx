"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteTripButton({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this trip?")) return;
    setLoading(true);
    try {
      await fetch(`/api/trips/${tripId}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={handleDelete} disabled={loading}
      className="text-red-500 hover:text-red-700 text-xs font-semibold disabled:opacity-50">
      {loading ? "..." : "Delete"}
    </button>
  );
}
