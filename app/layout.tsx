import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LocalCall — P2P Video Calls",
  description: "Real-time audio/video calling on your local WiFi network",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 antialiased">{children}</body>
    </html>
  );
}
