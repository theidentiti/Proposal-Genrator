"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

// Sign-in, sign-up and forgot-password get a photo (per request); every
// other auth route (update-password) keeps the plain gradient-brand panel.
const PHOTOS: Record<string, { src: string; alt: string }> = {
  "/sign-in": { src: "/images/auth/sign-in.jpg", alt: "" },
  "/sign-up": { src: "/images/auth/sign-up.jpg", alt: "" },
  "/forgot-password": { src: "/images/auth/forgot-password.jpg", alt: "" },
};

export function AuthVisualPanel() {
  const pathname = usePathname();
  const photo = PHOTOS[pathname];

  return (
    <div className="marketing-theme marketing-inverted relative hidden w-1/2 overflow-hidden bg-background lg:block">
      {photo ? (
        <>
          <Image src={photo.src} alt={photo.alt} fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[image:var(--gradient-brand)] opacity-20" />
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, oklch(1 0 0 / 15%) 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </>
      )}
      <div className="absolute inset-x-10 bottom-10 rounded-2xl border border-border bg-card/60 p-6 backdrop-blur-sm">
        <p className="text-lg font-medium text-balance text-foreground">
          &ldquo;Every proposal you send, signed and paid in one visit.&rdquo;
        </p>
      </div>
    </div>
  );
}
