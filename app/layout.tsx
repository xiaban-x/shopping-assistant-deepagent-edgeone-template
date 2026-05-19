import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "奶茶点单助手 | Milk Tea Order Assistant",
  description: "AI-powered milk tea ordering assistant with LangGraph workflow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh">
      <body className="min-h-screen antialiased bg-gray-50">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
