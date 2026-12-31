import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

/** Public layout: sticky navbar + page + footer. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 flex-col pt-[4.5rem]">{children}</div>
      <SiteFooter />
    </>
  );
}
