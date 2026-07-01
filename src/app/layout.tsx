import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { AdminProvider } from "@/context/AdminContext";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyScene | 마이씬 - 나만의 관람 기록장",
  description: "야구 직관, 영화, 드라마 관람 기록을 한 곳에서 관리하는 나만의 기록장",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full bg-gray-950 text-white font-sans">
        <AdminProvider>
          <Sidebar />
          <main className="md:ml-[240px] min-h-screen">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-16 md:pt-8">
              {children}
            </div>
          </main>
        </AdminProvider>
      </body>
    </html>
  );
}
