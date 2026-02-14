import type { Metadata } from "next";
import Link from "next/link";
import InteractiveBackground from "@/components/InteractiveBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "xpub Explorer",
  description: "Block explorer with xpub account viewing",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-gray-950 text-white min-h-screen">
        <InteractiveBackground />
        <header className="relative z-10 border-b border-gray-800">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-white hover:text-accent-400 transition-colors">
              xpub Explorer
            </Link>
            <span className="text-xs text-gray-500">
              Powered by NowNodes Blockbook
            </span>
          </div>
        </header>
        <main className="relative z-10 max-w-6xl mx-auto px-4 py-8 animate-fade-in">{children}</main>
      </body>
    </html>
  );
}
