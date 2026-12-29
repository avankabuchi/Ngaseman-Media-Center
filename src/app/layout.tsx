import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NGASEMAN AI MEDIA CENTER",
  description: "Pusat kendali media sosial Humas Lapas Kelas IIA Ngaseman",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
