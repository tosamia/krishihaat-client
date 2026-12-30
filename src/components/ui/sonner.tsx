"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";

/** Brand-tokenized toast host. Theme is forced to light until dark mode exists. */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "light" } = useTheme();
  const resolvedTheme = theme === "dark" ? "dark" : "light";

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-brand-leaf" />,
        info: <InfoIcon className="size-4 text-brand-sky" />,
        warning: <TriangleAlertIcon className="size-4 text-brand-gold-deep" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast font-sans",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
