import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureFlow — Premium E-Commerce",
  description: "A security-first e-commerce platform built with Next.js, PostgreSQL, and comprehensive DevSecOps practices including SAST, SCA, Container Security, IaC Security, and DAST.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#f9fafb] text-gray-900 antialiased">{children}</body>
    </html>
  );
}
