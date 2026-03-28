import { Metadata } from "next";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import BuilderCard from "@/components/builders/BuilderCard";
import { builders } from "@/data/builders";

export const metadata: Metadata = {
  title: "Builders",
  description:
    "Explore trusted builders and developers near Infopark Kochi. View track records, project counts, and connect directly.",
};

export default function BuildersPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <SectionHeading
          title="Trusted Builders"
          subtitle="Connect directly with verified builders who have a proven track record in the Kochi region."
        />
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {builders.map((builder) => (
            <BuilderCard key={builder.slug} builder={builder} />
          ))}
        </div>
      </Container>
    </section>
  );
}
