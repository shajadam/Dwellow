import { Property } from "@/lib/types";
import PropertyCard from "./PropertyCard";

export default function PropertyGrid({
  properties,
}: {
  properties: Property[];
}) {
  if (properties.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-neutral-500 text-sm">
          No properties match your filters. Try adjusting your search.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard key={property.slug} property={property} />
      ))}
    </div>
  );
}
