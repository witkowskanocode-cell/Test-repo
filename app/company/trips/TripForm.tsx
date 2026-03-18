"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/utils";
import type { Trip } from "@prisma/client";

interface TripFormProps {
  trip?: Trip;
  mode: "create" | "edit";
}

type FormData = {
  title: string;
  description: string;
  category: string;
  location: string;
  country: string;
  imageUrl: string;
  startDate: string;
  endDate: string;
  price: string;
  depositPercent: string;
  maxParticipants: string;
  targetGroup: string;
  program: string;
  includes: string;
  excludes: string;
  difficulty: string;
  status: string;
};

export default function TripForm({ trip, mode }: TripFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<FormData>({
    title: trip?.title ?? "",
    description: trip?.description ?? "",
    category: trip?.category ?? "surf",
    location: trip?.location ?? "",
    country: trip?.country ?? "Poland",
    imageUrl: trip?.imageUrl ?? "",
    startDate: trip?.startDate ? new Date(trip.startDate).toISOString().split("T")[0] : "",
    endDate: trip?.endDate ? new Date(trip.endDate).toISOString().split("T")[0] : "",
    price: trip?.price?.toString() ?? "",
    depositPercent: trip?.depositPercent?.toString() ?? "30",
    maxParticipants: trip?.maxParticipants?.toString() ?? "12",
    targetGroup: trip?.targetGroup ?? "all levels",
    program: trip?.program ?? "",
    includes: trip?.includes ?? "",
    excludes: trip?.excludes ?? "",
    difficulty: trip?.difficulty ?? "all",
    status: trip?.status ?? "ACTIVE",
  });

  function set(field: keyof FormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = mode === "create" ? "/api/trips" : `/api/trips/${trip!.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");

      router.push("/company/trips");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-5">Basic Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Trip Title *</label>
            <input type="text" value={form.title} onChange={set("title")} required className={inputClass} placeholder="e.g. 7-Day Surf Camp Lanzarote" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description *</label>
            <textarea value={form.description} onChange={set("description")} required rows={4} className={inputClass + " resize-none"} placeholder="Describe the trip..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category *</label>
              <select value={form.category} onChange={set("category")} className={inputClass}>
                {CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>{cat.emoji} {cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Difficulty</label>
              <select value={form.difficulty} onChange={set("difficulty")} className={inputClass}>
                <option value="all">All levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Target Group</label>
            <input type="text" value={form.targetGroup} onChange={set("targetGroup")} className={inputClass} placeholder="e.g. beginners, couples, solo travelers" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-5">Location & Dates</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location *</label>
              <input type="text" value={form.location} onChange={set("location")} required className={inputClass} placeholder="e.g. Lanzarote" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Country *</label>
              <input type="text" value={form.country} onChange={set("country")} required className={inputClass} placeholder="e.g. Spain" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date *</label>
              <input type="date" value={form.startDate} onChange={set("startDate")} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Date *</label>
              <input type="date" value={form.endDate} onChange={set("endDate")} required className={inputClass} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-5">Pricing & Capacity</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price per Person (€) *</label>
            <input type="number" value={form.price} onChange={set("price")} required min="0" step="0.01" className={inputClass} placeholder="1490" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Deposit % *</label>
            <input type="number" value={form.depositPercent} onChange={set("depositPercent")} required min="0" max="100" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Max Participants *</label>
            <input type="number" value={form.maxParticipants} onChange={set("maxParticipants")} required min="1" className={inputClass} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-5">Images</h2>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Main Image URL</label>
          <input type="url" value={form.imageUrl} onChange={set("imageUrl")} className={inputClass} placeholder="https://images.unsplash.com/..." />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-5">Program & Details</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Program / Itinerary *</label>
            <textarea value={form.program} onChange={set("program")} required rows={6} className={inputClass + " resize-none"}
              placeholder="Day 1: Arrival and welcome dinner&#10;Day 2: Morning surf session..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">What&apos;s Included</label>
              <textarea value={form.includes} onChange={set("includes")} rows={4} className={inputClass + " resize-none"}
                placeholder="Accommodation&#10;Daily breakfast&#10;Surf lessons (10h total)" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Not Included</label>
              <textarea value={form.excludes} onChange={set("excludes")} rows={4} className={inputClass + " resize-none"}
                placeholder="Flights&#10;Travel insurance&#10;Personal expenses" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
          <select value={form.status} onChange={set("status")} className={inputClass}>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-4">
        <button type="button" onClick={() => router.back()}
          className="flex-1 border-2 border-gray-300 text-gray-700 py-3.5 rounded-xl font-bold hover:border-gray-400 transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-3.5 rounded-xl font-bold transition-colors">
          {loading ? "Saving..." : mode === "create" ? "Create Trip" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
