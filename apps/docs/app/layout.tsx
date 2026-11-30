import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Recanica", template: "%s · Recanica" },
  description: "A project-owned working method for designing, building and verifying interfaces. No required kit.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f4" }, // browser chrome colour must be a literal
    { media: "(prefers-color-scheme: dark)", color: "#0e1013" }, // browser chrome colour must be a literal
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
