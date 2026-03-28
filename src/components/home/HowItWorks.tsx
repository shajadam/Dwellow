import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

const steps = [
  {
    number: "01",
    title: "Explore Listings",
    description:
      "Browse verified apartments, villas, and plots near Infopark Kochi. Filter by budget, type, and location.",
  },
  {
    number: "02",
    title: "Connect with Builders",
    description:
      "View detailed builder profiles with track records. No middlemen — connect directly with trusted developers.",
  },
  {
    number: "03",
    title: "Make It Yours",
    description:
      "Schedule visits, compare options, and move forward with confidence. We're here at every step.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-white">
      <Container>
        <SectionHeading
          title="How Dwellow Mint Works"
          subtitle="Three simple steps to finding your next home."
        />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-mint-50 text-mint-700 font-bold text-sm border border-mint-200">
                {step.number}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-neutral-500 leading-relaxed max-w-xs mx-auto">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
