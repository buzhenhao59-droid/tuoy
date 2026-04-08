import type { Metadata } from "next";
import "@/app/globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { AuthInitializer } from "@/components/AuthInitializer";

export const metadata: Metadata = {
  title: "StarSelect - 达人检索系统",
  description: "高效检索和管理社交媒体达人的平台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
        <AuthInitializer>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Navbar />
              <main className="flex-1 overflow-y-auto p-6">
                {children}
              </main>
            </div>
          </div>
        </AuthInitializer>
      </body>
    </html>
  );
}
