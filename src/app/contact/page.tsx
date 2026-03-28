import { Metadata } from "next";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ContactForm from "@/components/ui/ContactForm";
import { CONTACT_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Dwellow Mint. We help you find the right home near Infopark Kochi.",
};

export default function ContactPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <SectionHeading
          title="Get in Touch"
          subtitle="Have questions about a property or need help finding the right home? We're here to help."
        />
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <ContactForm />

          <div className="space-y-8">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-3">
                Office
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {CONTACT_INFO.address}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-3">
                Phone
              </h3>
              <p className="text-sm text-neutral-600">{CONTACT_INFO.phone}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-3">
                Email
              </h3>
              <p className="text-sm text-neutral-600">{CONTACT_INFO.email}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-3">
                Hours
              </h3>
              <div className="text-sm text-neutral-600 space-y-1">
                <p>Monday - Saturday: 9:00 AM - 7:00 PM</p>
                <p>Sunday: By appointment only</p>
              </div>
            </div>

            {/* Map placeholder */}
            <div className="bg-mint-50 border border-mint-200 rounded-lg p-8 text-center">
              <p className="text-sm text-mint-700 font-medium">
                Infopark Phase 1, Kakkanad
              </p>
              <p className="text-xs text-mint-600 mt-1">Kochi, Kerala 682042</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
