import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LabOS Director",
  description: "Laboratory opening command center",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
