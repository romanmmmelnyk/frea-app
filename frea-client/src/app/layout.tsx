import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ConditionalNavbar } from "@/components/ConditionalNavbar";
import { AuthDebug } from "@/components/AuthDebug";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FREA",
  description: "A Next.js application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[color:var(--color-surface-base)] text-[color:var(--color-text-high)]`}
      >
        <ThemeProvider>
          <AuthProvider>
            <ConditionalNavbar />
            <main>
              {children}
            </main>
            <AuthDebug />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
