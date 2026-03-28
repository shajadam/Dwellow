import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function CTASection() {
  return (
    <section className="py-20 bg-mint-600">
      <Container>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Ready to find your perfect home?
          </h2>
          <p className="mt-4 text-mint-100 text-base sm:text-lg leading-relaxed">
            Explore verified properties near Infopark Kochi or connect directly
            with trusted builders. Your next home is just a click away.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button href="/properties" variant="secondary" size="lg">
              Browse Properties
            </Button>
            <Button
              href="/contact"
              size="lg"
              className="bg-white text-mint-700 hover:bg-mint-50"
            >
              Talk to Us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
