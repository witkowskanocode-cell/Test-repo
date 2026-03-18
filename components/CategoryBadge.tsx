import { getCategoryBySlug } from "@/lib/utils";

interface CategoryBadgeProps {
  slug: string;
  size?: "sm" | "md" | "lg";
}

export default function CategoryBadge({ slug, size = "md" }: CategoryBadgeProps) {
  const category = getCategoryBySlug(slug);
  if (!category) return null;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium text-white ${category.color} ${sizeClasses[size]}`}
    >
      <span>{category.emoji}</span>
      <span>{category.label}</span>
    </span>
  );
}
