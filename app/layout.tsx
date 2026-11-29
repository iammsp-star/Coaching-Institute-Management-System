import type { Metadata, Viewport } from "next";
import { BrandingProvider } from "@/components/branding-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coaching Institute Management",
  description: "White-label coaching institute management app",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <BrandingProvider>{children}</BrandingProvider>
      </body>
    </html>
  );
}