import type { Metadata } from "next";
import { Inter, Heebo } from "next/font/google";
import "./globals.css";
import ClientProviders from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const heebo = Heebo({
  subsets: ["hebrew"],
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: "AnglitApp - אנגליט | Learn English",
  description:
    "למדו אנגלית בכיף! The most fun way to learn English for Hebrew speakers.",
  keywords: ["learn english", "hebrew", "flashcards", "language learning", "אנגלית"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <body className={`${inter.variable} ${heebo.variable} font-heebo antialiased`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
