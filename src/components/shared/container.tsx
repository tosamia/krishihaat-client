import * as React from "react";
import { cn } from "@/lib/utils";

/** Consistent page gutter and max width for every marketing/app section. */
function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="container"
      className={cn("mx-auto w-full max-w-[1320px] xl:px-12 px-5 sm:px-8", className)}
      {...props}
    />
  );
}

export { Container };
