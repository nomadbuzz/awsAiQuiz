import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { MainShell } from "@/components/layout/main-shell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "AWS AI Practitioner Prep",
    template: "%s · AWS AI Practitioner Prep",
  },
  description:
    "Study for the AWS Certified AI Practitioner (AIF-C01) exam with practice, flashcards, and exam simulation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${mono.variable} min-h-screen font-sans`}>
        <AppProviders>
          <MainShell>{children}</MainShell>
        </AppProviders>
      </body>
    </html>
  );
}
