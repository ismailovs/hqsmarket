import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arzon Qurilish",
  description: "Qurilish materiallarini qidiring va narxlarni taqqoslang — Xorazm",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
