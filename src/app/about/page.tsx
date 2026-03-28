import { Metadata } from "next";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Dwellow Mint — a modern platform simplifying the home buying journey near Infopark Kochi.",
};

const values = [
  {
    title: "Transparency",
    description:
      "Every listing on Dwellow Mint shows honest pricing, real photos, and verified details. No hidden costs, no surprises.",
  },
  {
    title: "Simplicity",
    description:
      "We cut through the noise of home buying. Clear categories, smart filters, and direct builder connections.",
  },
  {
    title: "Trust",
    description:
      "We partner only with builders who have a proven track record. Every property is verified before it reaches you.",
  },
  {
    title: "Local Expertise",
    description:
      "Built specifically for people working around Infopark Kochi. We understand the neighborhoods, commutes, and lifestyle.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-mint-50">
        <Container>
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
              Home buying should be{" "}
              <span className="text-mint-600">simple.</span>
            </h1>
            <p className="mt-6 text-lg text-neutral-500 leading-relaxed">
              Dwellow Mint was built with a single idea: people working near
              Infopark Kochi deserve a clear, modern way to find homes — without
              confusion, middlemen, or wasted time.
            </p>
          </div>
        </Container>
      </section>

      {/* Story */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">
              Our Story
            </h2>
            <div className="space-y-4 text-neutral-600 leading-relaxed">
              <p>
                Kochi&apos;s IT corridor is growing fast. Thousands of
                professionals move to Kakkanad every year, and finding a home
                near Infopark shouldn&apos;t mean scrolling through hundreds of
                irrelevant listings or dealing with unreliable brokers.
              </p>
              <p>
                Dwellow Mint was created to solve this. We connect home buyers
                directly with trusted builders who have real projects near the
                places you work. Every listing is verified, every price is
                transparent, and every builder has a track record you can check.
              </p>
              <p>
                We&apos;re not trying to be everything for everyone. We&apos;re
                a focused platform for one purpose: helping people around
                Infopark find their home with clarity and confidence.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-20 bg-neutral-50 border-y border-neutral-200">
        <Container>
          <h2 className="text-2xl font-bold text-neutral-900 mb-10">
            What We Stand For
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {values.map((v) => (
              <div key={v.title}>
                <h3 className="text-lg font-semibold text-neutral-900">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-500 leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-neutral-900">
              Start your home search today
            </h2>
            <p className="mt-3 text-neutral-500">
              Browse verified properties or connect with builders near Infopark.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Button href="/properties" size="lg">
                Explore Properties
              </Button>
              <Button href="/contact" variant="outline" size="lg">
                Contact Us
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
