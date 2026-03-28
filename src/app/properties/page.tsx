import { Suspense } from "react";
import { Metadata } from "next";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import SearchBar from "@/components/properties/SearchBar";
import PropertyGrid from "@/components/properties/PropertyGrid";
import { properties } from "@/data/properties";

export const metadata: Metadata = {
  title: "Properties",
  description:
    "Browse verified apartments, villas, and plots near Infopark Kochi. Find your perfect home with transparent pricing.",
};

export default function PropertiesPage({
  searchParams,
}: {
  searchParams: { type?: string; status?: string };
}) {
  const filtered = properties.filter((p) => {
    if (searchParams.type && p.type !== searchParams.type) return false;
    if (searchParams.status && p.status !== searchParams.status) return false;
    return true;
  });

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <SectionHeading
            title="All Properties"
            subtitle="Explore homes near Infopark Kochi."
            align="left"
          />
          <Suspense fallback={null}>
            <SearchBar />
          </Suspense>
        </div>
        <PropertyGrid properties={filtered} />
      </Container>
    </section>
  );
}
