"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Building2, UserCog } from "lucide-react";
import NLogo from "@/components/brand/n-logo";
import {
  AdminIcon,
  FeatureShipIcon,
  GridIcon,
  LoginIcon,
  LogoutIcon,
  SajuDiamondIcon,
  SearchIcon,
  ThemeIcon,
} from "@/components/icons/cyannium-ui-icons";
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
    icon: <LoginIcon className="size-[22px]" />,
  },
  {
    label: "피처 작업",
    href: "/features",
    icon: <FeatureShipIcon className="size-[22px]" />,
  },
  {
    label: "사주",
    href: "/saju",
    icon: <SajuDiamondIcon className="size-[22px]" />,
  },
];

// 팀원이 접속 상태를 보는 화면.
const OFFICE_MENU_ITEM = {
  label: "오피스",
  href: "/office",
  icon: <Building2 className="size-[22px]" strokeWidth={1.75} />,
};

// 로그인한 사람의 개인 공간. 비밀번호를 바꾼다.
const ACCOUNT_MENU_ITEM = {
  label: "내 계정",
  href: "/account",
  icon: <UserCog className="size-[22px]" strokeWidth={1.75} />,
};

const ADMIN_MENU_ITEM = {
  label: "관리자",
  href: "/admin",
  icon: <AdminIcon className="size-[22px]" />,
};

// 홈 화면의 각 칸으로 바로 가는 링크. 오피스는 4팀 오피스 화면으로 간다.
const SECTION_LINKS = [
  { label: "홈", href: "/#home" },
  { label: "오피스", href: "/office" },
  { label: "프로젝트", href: "/#projects" },
  { label: "연락처", href: "/#contact" },
];

const MENU_ITEM_CLASS =
  "group flex flex-col items-center gap-1.5 rounded-xl border border-transparent px-1 py-3 text-center text-xs font-medium whitespace-nowrap text-[var(--icon-default)] transition-colors hover:border-primary hover:bg-surface-subtle hover:text-[var(--icon-active)]";

// 헤더 오른쪽 버튼 3개(테마·검색·메뉴) 공통 모양.
const HEADER_BUTTON_CLASS =
  "size-9 rounded-[10px] text-[var(--icon-default)] hover:text-[var(--icon-active)] data-[state=open]:bg-surface-subtle data-[state=open]:text-[var(--icon-active)]";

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
        OFFICE_MENU_ITEM,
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

          <nav className="hidden items-center gap-1 text-sm font-medium md:flex" aria-label="주요 메뉴">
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
                className={HEADER_BUTTON_CLASS}
                aria-label={themeLabel}
                onClick={toggleTheme}
              >
                <ThemeIcon className="size-[19px]" />
              </Button>
            </NavTooltip>
            <NavTooltip label="검색">
              <Button
                variant="ghost"
                size="icon-lg"
                className={HEADER_BUTTON_CLASS}
                aria-label="검색"
              >
                <SearchIcon className="size-[19px]" />
              </Button>
            </NavTooltip>
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <NavTooltip label="메뉴">
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className={HEADER_BUTTON_CLASS}
                    aria-label="메뉴"
                  >
                    <GridIcon className="size-[19px]" />
                  </Button>
                </PopoverTrigger>
              </NavTooltip>
              <PopoverContent
                align="end"
                className="w-[296px] min-w-[288px] gap-0 rounded-2xl border p-2.5"
              >
                <div className="grid grid-cols-3 gap-1.5">
                  {isLoggedIn && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`${MENU_ITEM_CLASS} cursor-pointer`}
                    >
                      <LogoutIcon className="size-[22px]" />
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
                      {item.icon}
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
