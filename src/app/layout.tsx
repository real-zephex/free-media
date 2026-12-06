import "./globals.css";
import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { GoogleAnalytics } from "@next/third-parties/google";

import Navbar from "@/components/ui/navbar";
import { PreviewProvider } from "@/components/ui/quick-preview-modal";
import { font_inter, font_outfit } from "@/components/fonts";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/seo";

const APP_TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: APP_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: {
      default: SITE_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/logo.png",
        width: 1920,
        height: 1080,
        alt: `${SITE_NAME} Logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: {
      default: SITE_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
  keywords: [
    "Dramaflix",
    "stream movies online",
    "watch TV shows online",
    "web series",
    "trending movies",
    "streaming",
    "movies",
    "TV series",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <head>
        <GoogleAnalytics gaId="G-64S37Q7YY4" />
        {/* <Script
          type="text/javascript"
          src="//pl25806056.effectiveratecpm.com/07/e6/31/07e6311772411d8ec4ded0982962182c.js"
        /> */}
      </head>
      <body className={`${font_inter.variable} ${font_outfit.variable} font-sans antialiased`}>
        <NextTopLoader color="#E50914" height={3} showSpinner={false} />
        <PreviewProvider>
          <Navbar />
          <main className="min-h-screen bg-background text-foreground">
            {children}
          </main>
        </PreviewProvider>
      </body>
    </html>
  );
}
