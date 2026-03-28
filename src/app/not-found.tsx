import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="py-32">
      <Container>
        <div className="text-center max-w-md mx-auto">
          <div className="text-6xl font-bold text-mint-200 mb-4">404</div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-3">
            Page not found
          </h1>
          <p className="text-neutral-500 text-sm mb-8">
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved.
          </p>
          <Button href="/" size="lg">
            Back to Home
          </Button>
        </div>
      </Container>
    </section>
  );
}
