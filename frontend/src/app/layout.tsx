import type { Metadata } from "next";
import { EB_Garamond, Figtree } from "next/font/google";
import "./globals.css";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-eb-garamond",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "Andaaz Se | Pan-India Multimodal AI Culinary Heritage & Sous-Chef",
  description:
    "Transform unscripted vernacular family cooking videos into structured, multilingual recipes with a real-time visual sous-chef.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${ebGaramond.variable} ${figtree.variable}`}>
      <body className="min-h-screen bg-[#FFFFEB] text-[#1A1A1A] selection:bg-[#F0D7FF] selection:text-[#1A1A1A]">
        {children}
      </body>
    </html>
  );
}
