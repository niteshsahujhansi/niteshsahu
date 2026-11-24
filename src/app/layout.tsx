import type { Metadata } from "next";
import "./globals.css";
import { PortfolioProvider } from "@/context/PortfolioContext";

export const metadata: Metadata = {
  title: "Nitesh Sahu — Backend Engineer",
  description:
    "Portfolio of Nitesh Sahu — Backend Engineer specializing in Python, FastAPI, Cloud Architectures, RAG & AI Agent Orchestration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
