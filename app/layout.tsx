import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartFit — Персональний тренер",
  description: "Контроль тренувань, харчування та прогресу",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
