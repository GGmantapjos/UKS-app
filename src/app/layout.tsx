import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "UKS Management System",
  description: "Aplikasi manajemen Unit Kesehatan Sekolah",
};

import { Toaster } from "sonner";
import TopLoader from "@/components/TopLoader";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <TopLoader />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
