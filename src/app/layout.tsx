import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Monetize - Charge per request. No billing infra.",
  description:
    "Wrap any API endpoint with one function. Earn SOL per request via HTTP 402 on Solana. No Stripe, no database, no subscriptions.",
  metadataBase: new URL("https://monetize.mpptestkit.com"),
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Monetize - Charge per request. No billing infra.",
    description:
      "Wrap any API endpoint with one function. Earn SOL per request via HTTP 402 on Solana.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
