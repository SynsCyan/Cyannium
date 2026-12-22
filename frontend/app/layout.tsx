import type { Metadata } from "next";
import { Geist } from "next/font/google";
import type { ReactNode } from "react";
import AuthSync from "@/components/auth-sync";
import Footer from "@/components/footer";
import MailDialog from "@/components/mail-dialog";
import Navbar from "@/components/navbar";
import ThemeSync from "@/components/theme-sync";
import { THEME_STORAGE_KEY } from "@/stores/theme-store";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "CyanNium",
  // 탭 아이콘. 푸터 로고(n.png)와는 따로 둔다.
  icons: {
    icon: [
      { url: "/logo/favicon.ico", sizes: "any" },
      { url: "/logo/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: { url: "/logo/apple-icon.png", sizes: "180x180" },
  },
};

// 첫 화면이 그려지기 전에 저장된 다크 모드를 적용해 깜빡임을 막는다.
const themeInitScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)})||"{}");if(s.state&&s.state.theme==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geist.variable} bg-background text-foreground flex min-h-svh flex-col`}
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
