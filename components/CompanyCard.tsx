import Link from "next/link";
import Image from "next/image";
import type { Company } from "@prisma/client";
import { getCategoryBySlug } from "@/lib/utils";

type CompanyWithTripCount = Company & { _count?: { trips: number } };

export default function CompanyCard({ company }: { company: CompanyWithTripCount }) {
  const categories = company.categories
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <Link
      href={`/company/${company.slug}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-32 bg-gradient-to-br from-indigo-500 to-purple-600">
        {company.coverUrl && (
          <Image src={company.coverUrl} alt="" fill className="object-cover opacity-60" sizes="400px" />
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end gap-3">
          <div className="w-14 h-14 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl font-bold text-indigo-700 overflow-hidden flex-shrink-0">
            {company.logoUrl ? (
              <Image src={company.logoUrl} alt={company.name} width={56} height={56} className="object-cover" />
            ) : (
              company.name[0]
            )}
          </div>
        </div>
      </div>
      <div className="p-4 pt-2">
        <h3 className="font-bold text-gray-900 text-lg group-hover:text-indigo-700 transition-colors">
          {company.name}
        </h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{company.description}</p>
        <p className="text-xs text-gray-400 mt-2">📍 {company.location}</p>
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {categories.map((cat) => {
              const c = getCategoryBySlug(cat);
              return c ? (
                <span key={cat} className={`text-xs text-white px-2 py-0.5 rounded-full ${c.color}`}>
                  {c.emoji} {c.label}
                </span>
              ) : null;
            })}
          </div>
        )}
      </div>
    </Link>
  );
}
