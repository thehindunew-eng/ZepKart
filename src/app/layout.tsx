import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/components/AuthProvider";
import { CartProvider } from "@/components/CartProvider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zepkart.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ZepKart · Groceries from NCR stores",
    template: "%s · ZepKart",
  },
  description:
    "Order from neighbourhood stores in Delhi, Noida and Gurugram. Pickup or delivery, chat and bargain.",
  applicationName: "ZepKart",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: "ZepKart", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: "ZepKart",
    title: "ZepKart · Groceries from NCR stores",
    description:
      "Order from neighbourhood stores in Delhi, Noida and Gurugram. Pickup or delivery, chat and bargain.",
    url: siteUrl,
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "ZepKart" }],
  },
  twitter: {
    card: "summary",
    title: "ZepKart · Groceries from NCR stores",
    description:
      "Order from neighbourhood stores in Delhi, Noida and Gurugram. Pickup or delivery, chat and bargain.",
    images: ["/icons/icon-512.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#16a34a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
