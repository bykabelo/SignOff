import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Signoff — client review and approval, without the back-and-forth",
  description:
    "Share work through one link. Your client approves or comments — no login, no account. You hear about it instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/*
        Funnel Display/Funnel Sans aren't in next/font/google's bundled
        catalog yet (too recent an addition to Google Fonts for this
        Next.js version's frozen metadata) — loaded directly instead,
        same as the design source does.
      */}
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;600;700&family=Funnel+Sans:wght@400;500;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
