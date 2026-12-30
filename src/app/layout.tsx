import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Noto_Sans_Sinhala, Yaldevi } from "next/font/google";
import "./base.css";
import "./site.css";
import "./admin.css";

const display = Yaldevi({ subsets: ["latin", "sinhala"], variable: "--f-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--f-si", preload: false });

export const metadata: Metadata = {
  title: "Hair, skin, nails and bridal | Book online",
  description: "See prices and free times, and book your appointment online.",
};
export const viewport: Viewport = { themeColor: "#2a0f24" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${sinhala.variable}`}>
      <body>{children}</body>
    </html>
  );
}
