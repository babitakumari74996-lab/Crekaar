import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { GlobalChrome } from "@/components/site/global-chrome";
import { getSessionUser } from "@/lib/auth";
import { getCategories, getCollections } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Crekaar — Architecture, Interiors & Custom Furniture",
    template: "%s · Crekaar",
  },
  description:
    "Crekaar Interiors & Architects: architecture, complete interior design and custom furniture manufactured in our own workshop. Amravati and Pune, Maharashtra.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Crekaar — Architecture, Interiors & Custom Furniture",
    description:
      "Architecture, interiors and custom furniture from Crekaar's own workshop in Amravati and Pune, Maharashtra.",
    type: "website",
    locale: "en_IN",
    siteName: "Crekaar",
  },
  twitter: { card: "summary_large_image", title: "Crekaar Interiors & Architects" },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, categories, collections, user] = await Promise.all([
    getSettings(),
    getCategories(),
    getCollections(),
    getSessionUser(),
  ]);

  // Safe fallbacks for database queries
  const safeCategories = categories || [];
  const safeCollections = collections || [];

  return (
    <html lang="en">
      <body className="min-h-screen bg-ivory text-ink antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:border focus:border-ink focus:bg-ivory focus:px-4 focus:py-2">
          Skip to content
        </a>
        <SiteHeader
          phoneDisplay={settings.phone_display}
          whatsappNumber={settings.whatsapp_number}
          categories={safeCategories.map((c) => ({ name: c.name, slug: c.slug }))}
          collections={safeCollections.map((c) => ({ name: c.name, slug: c.slug, tagline: c.tagline, imageUrl: c.imageUrl }))}
          user={user ? { name: user.name, role: user.role } : null}
        />
        <main id="main" className="min-h-[50vh]">
          {children}
        </main>
        <SiteFooter settings={settings} categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} />
        <GlobalChrome whatsappNumber={settings.whatsapp_number} phoneDisplay={settings.phone_display} />
        <p className="sr-only">
          Crekaar Interiors &amp; Architects. Phone {settings.phone_display}. {settings.working_hours}.{" "}
          <Link href="/contact">Contact Crekaar</Link>
        </p>
      </body>
    </html>
  );
}
