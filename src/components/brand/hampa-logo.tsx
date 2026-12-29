import Image from "next/image";
import logo from "@/assets/brand/hampa-logo.png";

// The official Hampa wordmark (docs/engineering/14-brand.md). It is yellow, so it may
// only sit on brand green or the dark background, never on cream or white.
// Fixed size: width/height give a 1x/2x srcset instead of the 2247px source.
const HEIGHT = 36;
const WIDTH = Math.round((logo.width / logo.height) * HEIGHT);

export function HampaLogo({
  alt,
  className,
  eager = false,
}: {
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={logo}
      alt={alt}
      width={WIDTH}
      height={HEIGHT}
      className={className}
      loading={eager ? "eager" : "lazy"}
    />
  );
}
