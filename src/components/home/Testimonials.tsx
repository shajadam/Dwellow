import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { testimonials } from "@/data/testimonials";

export default function Testimonials() {
  return (
    <section className="py-20">
      <Container>
        <SectionHeading
          title="What Homeowners Say"
          subtitle="Real stories from people who found their homes through Dwellow Mint."
        />
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="bg-white border border-neutral-200 rounded-lg p-6"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                className="text-mint-300 mb-3"
              >
                <path
                  d="M10 8c-1.1 0-2 .9-2 2v2H6v4h4v-4H8v-2h2c1.1 0 2-.9 2-2V8h-2zm8 0c-1.1 0-2 .9-2 2v2h-2v4h4v-4h-2v-2h2c1.1 0 2-.9 2-2V8h-2z"
                  fill="currentColor"
                />
              </svg>
              <p className="text-neutral-600 leading-relaxed text-sm">
                {t.quote}
              </p>
              <div className="mt-4 pt-4 border-t border-neutral-100">
                <p className="text-sm font-semibold text-neutral-900">
                  {t.name}
                </p>
                <p className="text-xs text-neutral-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
