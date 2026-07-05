import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ParticleBackground from "@/components/ui/ParticleBackground";
import Providers from "@/components/Providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TalentProof - AI-Powered Skill Assessments",
  description: "Validate your skills with AI-powered assessments and earn verifiable certificates.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground font-sans noise-bg">
        <ParticleBackground />
        <Providers>
          <Navbar />
          <Sidebar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
