import Container from "@/components/ui/Container";

const stats = [
  { value: "120+", label: "Verified Properties" },
  { value: "25+", label: "Trusted Builders" },
  { value: "800+", label: "Happy Homeowners" },
  { value: "5 min", label: "Avg. from Infopark" },
];

export default function Stats() {
  return (
    <section className="py-16 bg-neutral-50 border-y border-neutral-200">
      <Container>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-mint-700">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-neutral-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
