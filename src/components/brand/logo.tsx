import lockupBlack from "@/assets/brand/lockup-horizontal-black.svg";
import lockupWhite from "@/assets/brand/lockup-horizontal-white.svg";
import symbolSmallBlack from "@/assets/brand/symbol-small-black.svg";
import symbolSmallWhite from "@/assets/brand/symbol-small-white.svg";
import { cn } from "@/lib/utils/cn";

// The brand ships distinct files for dark backgrounds (thinner blocks), so we
// swap files instead of recoloring one.
function ThemedImage({
  light,
  dark,
  className,
}: {
  light: string;
  dark: string;
  className?: string;
}) {
  return (
    <>
      <img src={light} alt="Slotify" className={cn("dark:hidden", className)} />
      <img src={dark} alt="Slotify" className={cn("hidden dark:block", className)} />
    </>
  );
}

export function Logo({ className }: { className?: string }) {
  return <ThemedImage light={lockupBlack} dark={lockupWhite} className={className} />;
}

// "small" variant: wider gaps, made for 24px and below.
export function LogoSymbol({ className }: { className?: string }) {
  return <ThemedImage light={symbolSmallBlack} dark={symbolSmallWhite} className={className} />;
}
