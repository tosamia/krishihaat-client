import { getInitials } from "@/lib/auth/types";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  image?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "size-8 text-[0.7rem]",
  md: "size-9 text-xs",
  lg: "size-14 text-base",
} as const;

/** Circular avatar with an initials fallback when no image is set. */
export function UserAvatar({ name, image, size = "md", className }: UserAvatarProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={`${name} profile photo`}
        className={cn(
          "shrink-0 rounded-full border border-brand-line-strong object-cover",
          sizeClass,
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-forest font-semibold tracking-wide text-brand-gold",
        sizeClass,
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
