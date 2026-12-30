import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pulse rounded-xl bg-brand-cream-deep [background-image:linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.6)_46%,transparent_70%)] [background-size:220%_100%]",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
