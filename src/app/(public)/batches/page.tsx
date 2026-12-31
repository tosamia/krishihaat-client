import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Harvest Batches" };

export default function BatchesPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Harvest Batches"
          title="Fresh harvests, opening soon."
          description="The live harvest marketplace with server-side search, filters, sorting and pagination is coming in Phase 03. Register as a buyer now so your account is ready."
        />
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild className="rounded-full">
            <Link href="/register">Create an account</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
