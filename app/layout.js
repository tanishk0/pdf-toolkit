import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "PDF Toolkit – Merge, Extract & Convert PDFs",
  description:
    "Free, fast PDF tools in your browser. Merge multiple PDFs, extract specific pages, or convert PDF pages to images — no uploads to third-party servers.",
  keywords: "pdf merge, pdf tools, extract pdf pages, pdf to image, free pdf editor",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
