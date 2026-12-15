import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/ui/MotionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

export const metadata: Metadata = {
  title: "VENOW | Procurement, without the chaos.",
  description:
    "VENOW is a centralized procurement management platform for manufacturing businesses. Manage suppliers, compare quotations with AI Quotation Intelligence, control approvals, track deliveries, and verify supplier invoices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--dark-page)] text-[var(--dark-text-primary)] font-sans">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
