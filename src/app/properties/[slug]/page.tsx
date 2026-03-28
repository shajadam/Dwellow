import { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import PropertyGallery from "@/components/properties/PropertyGallery";
import { properties } from "@/data/properties";
import { formatPrice } from "@/lib/utils";

const statusLabels: Record<string, string> = {
  ready: "Ready to Move",
  "under-construction": "Under Construction",
  upcoming: "Upcoming",
};

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const property = properties.find((p) => p.slug === params.slug);
  if (!property) return { title: "Not Found" };
  return {
    title: property.title,
    description: property.description,
  };
}

export default function PropertyDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const property = properties.find((p) => p.slug === params.slug);
  if (!property) notFound();

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Gallery - left */}
          <div className="lg:col-span-3">
            <PropertyGallery images={property.images} />
          </div>

          {/* Info - right */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge
                label={statusLabels[property.status]}
                variant={property.status}
              />
              <Badge
                label={property.type.charAt(0).toUpperCase() + property.type.slice(1)}
                variant={property.type}
              />
              {property.nearInfopark && (
                <Badge label="Near Infopark" variant="apartment" />
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              {property.title}
            </h1>

            <p className="mt-2 text-neutral-500 flex items-center gap-1 text-sm">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M7 1.17a4.08 4.08 0 00-4.08 4.08C2.92 8.33 7 12.83 7 12.83s4.08-4.5 4.08-7.58A4.08 4.08 0 007 1.17zm0 5.54a1.46 1.46 0 110-2.92 1.46 1.46 0 010 2.92z"
                  fill="#9ca3af"
                />
              </svg>
              {property.location}
            </p>

            <div className="mt-6 text-3xl font-bold text-mint-700">
              {formatPrice(property.price, property.priceUnit)}
            </div>

            {/* Specs */}
            <div className="mt-6 grid grid-cols-3 gap-4">
              {property.type !== "plot" && (
                <>
                  <div className="bg-neutral-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-neutral-900">
                      {property.bedrooms}
                    </div>
                    <div className="text-xs text-neutral-500">Bedrooms</div>
                  </div>
                  <div className="bg-neutral-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-neutral-900">
                      {property.bathrooms}
                    </div>
                    <div className="text-xs text-neutral-500">Bathrooms</div>
                  </div>
                </>
              )}
              <div className="bg-neutral-50 rounded-lg p-3 text-center">
                <div className="text-lg font-semibold text-neutral-900">
                  {property.area}
                </div>
                <div className="text-xs text-neutral-500">Sq. Ft.</div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-neutral-900 mb-2">
                Builder
              </h3>
              <p className="text-sm text-neutral-600">{property.builder}</p>
            </div>

            <div className="mt-6 flex gap-3">
              <Button href="/contact" size="lg" className="flex-1">
                I&apos;m Interested
              </Button>
              <Button href="/contact" variant="outline" size="lg">
                Schedule Visit
              </Button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-12">
          <h2 className="text-lg font-semibold text-neutral-900 mb-3">
            About This Property
          </h2>
          <p className="text-neutral-600 leading-relaxed max-w-3xl">
            {property.description}
          </p>
        </div>

        {/* Amenities */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">
            Amenities
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {property.amenities.map((amenity) => (
              <div
                key={amenity}
                className="flex items-center gap-2 text-sm text-neutral-600"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="text-mint-500 flex-shrink-0"
                >
                  <path
                    d="M13.3 4.7L6 12l-3.3-3.3 1.4-1.4L6 9.2l5.9-5.9 1.4 1.4z"
                    fill="currentColor"
                  />
                </svg>
                {amenity}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
