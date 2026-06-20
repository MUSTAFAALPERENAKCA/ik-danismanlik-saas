import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kadro AI — İK Danışmanlığı için Akıllı Eşleştirme",
  description: "İK danışmanlık firmaları için AI destekli aday eşleştirme platformu",
};

const isDemoMode = process.env.DEMO_MODE === "true";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const html = (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );

  // DEMO_MODE: gerçek Clerk anahtarı olmadan sahte verilerle ekran görüntüsü almak için.
  return isDemoMode ? html : <ClerkProvider>{html}</ClerkProvider>;
}
