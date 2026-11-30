import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@recanica/ui/components/tooltip";
import { Toaster } from "@recanica/ui/components/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Recanica", template: "%s · Recanica" },
  description: "A project-owned way to design and verify interfaces, with optional reference parts.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" }, // recanica-ignore: browser chrome colour must be a literal
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" }, // recanica-ignore: browser chrome colour must be a literal
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
