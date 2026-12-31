import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** Split editorial auth layout using the KrishiHaat agricultural design system. */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <section className="account-spread relative overflow-hidden py-6 sm:py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(circle_at_20%_20%,rgba(244,185,66,0.20),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(101,148,71,0.16),transparent_50%)]"
      />
      <Container className="grid items-stretch gap-8 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="account-photo relative hidden overflow-hidden rounded-[2rem] lg:block">
          <Image
            src="/images/harvest/fields.webp"
            alt="Sunrise over a vegetable farm"
            fill
            unoptimized
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-black/40" />
          <div className="absolute inset-x-8 top-8 flex items-center gap-2 text-brand-paper">
            <Logo tone="onDark" />
          </div>
          <div className="absolute inset-x-8 bottom-8 text-brand-paper">
            <span className="eyebrow eyebrow-on-dark">Farm to home</span>
            <p className="mt-3 max-w-lg font-display text-[clamp(2.6rem,4.2vw,3.8rem)] tracking-[-0.055em] leading-none font-medium">
              From the fields<br /><em>to your table.</em>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-paper/80">
              Verified farmer groups sell upcoming harvests directly to families across
              Bangladesh — fresher produce, fairer prices, full traceability.
            </p>
          </div>
        </div>

        <div className="flex items-center">
          <div className="w-full rounded-[2rem] border border-brand-line bg-white p-6 shadow-soft sm:p-10">
            <div className="lg:hidden">
              <Logo />
            </div>
            <div className="mt-5 lg:mt-0">
              <span className="eyebrow">KrishiHaat account</span>
              <h1 className="mt-2 font-display text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.02em] text-brand-forest sm:text-[2.5rem]">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-brand-muted">{subtitle}</p>
            </div>
            <div className="mt-7">{children}</div>
            <div className="mt-6 text-center text-sm text-brand-muted">{footer}</div>
            <p className="mt-4 text-center text-xs text-brand-muted/80">
              <Link href="/" className="underline-offset-4 hover:text-brand-forest hover:underline">
                ← Back to Home
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
