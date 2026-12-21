import type { Metadata, Viewport } from "next";
import { profile as p, site, socials } from "@/lib/profile";
import "./globals.css";
const title = p.name + " | " + p.role + " & " + p.specialty;
export const metadata: Metadata = {
  title,
  description: p.intro + " " + p.available,
  metadataBase: new URL(site),
  openGraph: {
    title,
    description: p.intro,
    type: "profile",
    images: ["/og.jpg"],
  },
  twitter: { card: "summary_large_image", title, images: ["/og.jpg"] },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: p.name,
              jobTitle: p.role,
              email: p.email,
              image: site + p.photo,
              url: site,
              sameAs: Object.values(socials),
            }),
          }}
        />
      </body>
    </html>
  );
}
