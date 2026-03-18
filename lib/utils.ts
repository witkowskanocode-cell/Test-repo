export const CATEGORIES = [
  { slug: "surf", label: "Surfing", emoji: "🏄", color: "bg-blue-500" },
  { slug: "yoga", label: "Yoga & Wellness", emoji: "🧘", color: "bg-green-500" },
  { slug: "horse", label: "Horse Riding", emoji: "🐴", color: "bg-amber-600" },
  { slug: "snowboard", label: "Snowboarding & Skiing", emoji: "🏂", color: "bg-sky-500" },
  { slug: "dance", label: "Dance & Music", emoji: "💃", color: "bg-pink-500" },
  { slug: "climbing", label: "Climbing & Trekking", emoji: "🧗", color: "bg-orange-500" },
  { slug: "diving", label: "Scuba Diving", emoji: "🤿", color: "bg-cyan-600" },
  { slug: "cycling", label: "Cycling & MTB", emoji: "🚵", color: "bg-lime-600" },
  { slug: "kite", label: "Kitesurfing & Windsurfing", emoji: "🪁", color: "bg-purple-500" },
  { slug: "sailing", label: "Sailing", emoji: "⛵", color: "bg-indigo-500" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function formatPrice(price: number, currency = "EUR") {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateRange(start: Date | string, end: Date | string) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function tripDurationDays(start: Date | string, end: Date | string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .trim();
}
