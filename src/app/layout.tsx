import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { Medicion } from "@/components/medicion";
import { instagramUrl, siteUrl } from "@/data/site-content";

import "./globals.css";

const karla = localFont({
  src: [
    // Sin pyftsubset disponible: servimos los TTF de los 5 pesos que usa el sitio.
    { path: "./fonts/Karla-Light.ttf", weight: "300", style: "normal" },
    { path: "./fonts/Karla-LightItalic.ttf", weight: "300", style: "italic" },
    { path: "./fonts/Karla-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Karla-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/Karla-Bold.ttf", weight: "700", style: "normal" }
  ],
  variable: "--font-karla",
  display: "swap"
});

const title = "Digital Amenities | Software a medida para negocios";
const description =
  "Hacemos sistemas de gestión, aplicaciones, integraciones y automatizaciones con IA para negocios y empresas. Mirá los que ya están en uso en un hotel, un estudio de pilates y un salón de belleza.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Digital Amenities"
  },
  description,
  applicationName: "Digital Amenities",
  keywords: [
    "amenities digitales",
    "desarrollo de software a medida",
    "sistemas de gestión",
    "bots de WhatsApp con IA",
    "software para consorcios",
    "software para barrios privados",
    "Citify",
    "Countrify",
    "Tucumán",
    "Argentina"
  ],
  authors: [{ name: "Digital Amenities", url: siteUrl }],
  creator: "Digital Amenities",
  publisher: "Digital Amenities",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: siteUrl,
    siteName: "Digital Amenities",
    title,
    description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Digital Amenities — El confort también es digital"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  formatDetection: { email: false, address: false, telephone: false },
  category: "technology"
};

export const viewport: Viewport = {
  themeColor: "#f1f0f1",
  colorScheme: "light"
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Digital Amenities",
  url: siteUrl,
  logo: `${siteUrl}/assets/brand/digital-logo-dark.svg`,
  description,
  slogan: "El confort también es digital",
  areaServed: "AR",
  sameAs: [instagramUrl, "https://citify.com.ar", "https://countrify.com.ar"]
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es-AR">
      <body className={karla.variable}>
        {children}
        <Medicion />
        <script
          type="application/ld+json"
          // Contenido estático propio, no viene de entrada de usuario.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
