"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Grip, LogOut, Search, ShieldCheck, User, UserCog } from "lucide-react";
import sajuIcon from "@/assets/saju-icon.png";
import NLogo from "@/components/brand/n-logo";
import shipIcon from "@/assets/ship-icon.png";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { useThemeStore } from "@/stores/theme-store";

// 메뉴 순서: 로그인 → 피처 작업 → 사주.
const MENU_ITEMS: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "로그인",
    href: "/login",
    icon: <User className="size-6" strokeWidth={1.75} />,
  },
  {
    label: "피처 작업",
    href: "/features",
    icon: (
      <Image src={shipIcon} alt="" className="size-7 object-contain dark:invert" />
    ),
  },
  {
    label: "사주",
    href: "/saju",
    icon: (
      <Image src={sajuIcon} alt="" className="size-6 object-contain dark:invert" />
    ),
  },
];

// 로그인한 사람의 개인 공간. 비밀번호를 바꾼다.
const ACCOUNT_MENU_ITEM = {
  label: "내 계정",
  href: "/account",
  icon: <UserCog className="size-6" strokeWidth={1.75} />,
};

const ADMIN_MENU_ITEM = {
  label: "관리자",
  href: "/admin",
  icon: <ShieldCheck className="size-6" strokeWidth={1.75} />,
};

// 홈 화면의 각 칸으로 바로 가는 링크.
const SECTION_LINKS = [
  { label: "홈", href: "/#home" },
  { label: "오피스", href: "/#office" },
  { label: "프로젝트", href: "/#projects" },
  { label: "연락처", href: "/#contact" },
];

const MENU_ITEM_CLASS =
  "hover:bg-muted flex flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center text-xs leading-tight font-medium transition-colors";

function NavTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const setLoggedIn = useAuthStore((state) => state.setLoggedIn);

  const themeLabel = theme === "dark" ? "라이트 모드" : "다크 모드";
  const closeMenu = () => setMenuOpen(false);
  // 로그인하면 메뉴의 로그인 자리에 로그아웃을 보여 준다.
  const menuItems = isLoggedIn
    ? [
        ACCOUNT_MENU_ITEM,
        ...MENU_ITEMS.filter((item) => item.href !== "/login"),
        ...(isAdmin ? [ADMIN_MENU_ITEM] : []),
      ]
    : MENU_ITEMS;

  async function handleLogout() {
    closeMenu();
    // 이 브라우저의 로그인만 끝내고, 다른 기기의 로그인은 유지한다.
    await getSupabase()?.auth.signOut({ scope: "local" });
    setLoggedIn(false);
  }

  return (
    <TooltipProvider>
      <header
        className="border-border sticky top-0 z-40 shrink-0 border-b backdrop-blur-sm"
        style={{ backgroundColor: "var(--header-bg)" }}
      >
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="홈" className="group flex shrink-0 items-center gap-2.5">
            <NLogo className="h-8 w-auto shrink-0" priority />
            <span className="text-[15px] font-semibold tracking-tight">cyannium.com</span>
            <span className="border-border bg-mint-badge text-mint-ink rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-medium">
              v1.0
            </span>
          </Link>

          <nav className="hidden items-center gap-1 text-sm font-medium md:flex" aria-label="홈 화면 칸">
            {SECTION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:bg-mint-badge hover:text-foreground rounded-lg px-3 py-1.5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <NavTooltip label={themeLabel}>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={themeLabel}
                onClick={toggleTheme}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="theme-half-clip">
                      <path d="M12 3a9 9 0 0 1 0 18Z" />
                    </clipPath>
                  </defs>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 3v18" />
                  <g clipPath="url(#theme-half-clip)">
                    <path d="M12 8.5 17.5 3" />
                    <path d="M12 13.5 21 4.5" />
                    <path d="M12 18.5 21 9.5" />
                    <path d="M14 21.5 21 14.5" />
                  </g>
                </svg>
              </Button>
            </NavTooltip>
            <NavTooltip label="검색">
              <Button variant="ghost" size="icon-lg" aria-label="검색">
                <Search className="size-5" strokeWidth={1.75} />
              </Button>
            </NavTooltip>
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <NavTooltip label="메뉴">
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon-lg" aria-label="메뉴">
                    <Grip className="size-5" strokeWidth={1.75} />
                  </Button>
                </PopoverTrigger>
              </NavTooltip>
              <PopoverContent
                align="end"
                className="w-64 gap-0 rounded-2xl p-3"
              >
                <div className="grid grid-cols-3 gap-2">
                  {isLoggedIn && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`${MENU_ITEM_CLASS} cursor-pointer`}
                    >
                      <span className="inline-flex size-8 items-center justify-center">
                        <LogOut className="size-6" strokeWidth={1.75} />
                      </span>
                      <span>로그아웃</span>
                    </button>
                  )}
                  {menuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className={MENU_ITEM_CLASS}
                    >
                      <span className="inline-flex size-8 items-center justify-center">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
}
