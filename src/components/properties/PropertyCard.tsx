import Image from "next/image";
import Link from "next/link";
import { Property } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import Badge from "@/components/ui/Badge";

const statusLabels: Record<string, string> = {
  ready: "Ready to Move",
  "under-construction": "Under Construction",
  upcoming: "Upcoming",
};

export default function PropertyCard({ property }: { property: Property }) {
  return (
    <Link
      href={`/properties/${property.slug}`}
      className="group block bg-white border border-neutral-200 rounded-lg overflow-hidden hover:border-neutral-300 transition-colors"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-mint-50 overflow-hidden">
        <Image
          src={property.images[0]}
          alt={property.title}
          fill
          className="object-cover"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge label={statusLabels[property.status]} variant={property.status} />
          {property.nearInfopark && (
            <Badge label="Near Infopark" variant="apartment" />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-neutral-900 group-hover:text-mint-700 transition-colors line-clamp-1">
            {property.title}
          </h3>
          <span className="text-base font-bold text-mint-700 whitespace-nowrap">
            {formatPrice(property.price, property.priceUnit)}
          </span>
        </div>

        <p className="mt-1 text-sm text-neutral-500 flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M7 1.17a4.08 4.08 0 00-4.08 4.08C2.92 8.33 7 12.83 7 12.83s4.08-4.5 4.08-7.58A4.08 4.08 0 007 1.17zm0 5.54a1.46 1.46 0 110-2.92 1.46 1.46 0 010 2.92z"
              fill="#9ca3af"
            />
          </svg>
          {property.location}
        </p>

        {/* Specs */}
        {property.type !== "plot" && (
          <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-4 text-xs text-neutral-500">
            <span>{property.bedrooms} Bed</span>
            <span className="w-px h-3 bg-neutral-200" />
            <span>{property.bathrooms} Bath</span>
            <span className="w-px h-3 bg-neutral-200" />
            <span>{property.area} sqft</span>
          </div>
        )}
        {property.type === "plot" && (
          <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-4 text-xs text-neutral-500">
            <span>{property.area} sqft</span>
            <span className="w-px h-3 bg-neutral-200" />
            <span className="capitalize">{property.type}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
