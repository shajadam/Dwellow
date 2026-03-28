import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import PropertyCard from "@/components/properties/PropertyCard";
import Button from "@/components/ui/Button";
import { properties } from "@/data/properties";

export default function FeaturedProperties() {
  const featured = properties.filter((p) => p.nearInfopark).slice(0, 3);

  return (
    <section className="py-20">
      <Container>
        <SectionHeading
          title="Featured Properties"
          subtitle="Hand-picked homes near Infopark Kochi, verified and ready for you to explore."
        />
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((property) => (
            <PropertyCard key={property.slug} property={property} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button href="/properties" variant="outline">
            View All Properties
          </Button>
        </div>
      </Container>
    </section>
  );
}
