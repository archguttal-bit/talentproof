"use client";

import Image from "next/image";

const ASPECT = 1536 / 1024;

type LogoSize = "hero" | "navbar" | "auth" | "dashboard" | "certificate";

interface BrandLogoProps {
  size: LogoSize;
  glow?: boolean;
  priority?: boolean;
  className?: string;
  watermark?: boolean;
}

const sizeMap: Record<LogoSize, number> = {
  hero: 420,
  navbar: 140,
  auth: 260,
  dashboard: 180,
  certificate: 280,
};

export default function BrandLogo({
  size,
  glow = false,
  priority = false,
  className = "",
  watermark = false,
}: BrandLogoProps) {
  const width = sizeMap[size];
  const height = Math.round(width / ASPECT);

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{
        width,
        height,
        maxWidth: "none",
        opacity: watermark ? 0.18 : undefined,
      }}
    >
      {glow && !watermark && (
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-40 z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(59,130,246,0.5) 0%, rgba(34,211,238,0.3) 50%, transparent 70%)",
          }}
        />
      )}
      <Image
        src="/assets/talentproof-logo.png"
        alt="TalentProof"
        width={width}
        height={height}
        priority={priority}
        className="object-contain"
      />
    </div>
  );
}
