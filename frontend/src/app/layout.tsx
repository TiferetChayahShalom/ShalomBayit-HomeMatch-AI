import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "ShalomBayit HomeMatch AI",
  description: "Find a Home. Build Your Future.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <html 
lang="en"><body>{children}</body></html>;
}
