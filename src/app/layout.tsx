import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ExecutiveAI — AI Chief of Staff",
  description: "AI-powered executive intelligence: meeting analysis, risk detection, stakeholder sentiment, decision tracking, and executive briefings.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
