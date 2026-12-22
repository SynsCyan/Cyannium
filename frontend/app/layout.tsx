import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import AuthSync from "@/components/auth-sync";
import Footer from "@/components/footer";
import MailDialog from "@/components/mail-dialog";
import Navbar from "@/components/navbar";
import ThemeSync from "@/components/theme-sync";
import { THEME_STORAGE_KEY } from "@/stores/theme-store";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
// 버전·경로·이메일 같은 짧은 정보에 쓰는 고정폭 글꼴.
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: "cyannium.com",
  icons: {
    icon: [
      { url: "/logo/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/logo/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/logo/apple-icon.png",
  },
};

// 첫 화면이 그려지기 전에 테마를 적용해 깜빡임을 막는다. 저장된 값이 없으면 다크 모드가 기본이다.
const themeInitScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)})||"{}");if(!(s.state&&s.state.theme==="light"))document.documentElement.classList.add("dark")}catch(e){document.documentElement.classList.add("dark")}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geist.variable} ${jetbrainsMono.variable} bg-background text-foreground flex min-h-svh flex-col`}
      >
        <ThemeSync />
        <AuthSync />
        <Navbar />
        {children}
        <Footer />
        <MailDialog />
      </body>
    </html>
  );
}
