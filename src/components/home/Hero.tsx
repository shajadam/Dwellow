import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function Hero() {
  return (
    <section className="bg-mint-50 py-20 sm:py-28 lg:py-32">
      <Container>
        <div className="max-w-3xl">
          <div className="inline-block px-3 py-1 mb-6 text-xs font-semibold text-mint-700 bg-mint-100 rounded-full">
            Homes near Infopark Kochi
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 tracking-tight leading-tight">
            Find your home,
            <br />
            <span className="text-mint-600">without the confusion.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-neutral-500 leading-relaxed max-w-xl">
            Dwellow Mint connects home buyers and trusted builders near Infopark
            Kochi. Clear listings, honest pricing, zero hassle.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button href="/properties" size="lg">
              Explore Properties
            </Button>
            <Button href="/builders" variant="outline" size="lg">
              View Builders
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-neutral-400">
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1l2.12 4.3L15 6.1l-3.5 3.41.83 4.82L8 12.18l-4.33 2.15.83-4.82L1 6.1l4.88-.8L8 1z"
                  fill="#14b8a6"
                />
              </svg>
              <span>Verified Listings</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13.3 4.7L6 12l-3.3-3.3 1.4-1.4L6 9.2l5.9-5.9 1.4 1.4z"
                  fill="#14b8a6"
                />
              </svg>
              <span>Trusted Builders</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 2a6 6 0 100 12A6 6 0 008 2zm0 1a5 5 0 110 10A5 5 0 018 3zm-.5 2v3.5l2.5 1.5.5-.87-2-1.2V5H7.5z"
                  fill="#14b8a6"
                />
              </svg>
              <span>Quick Response</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
