"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { AtSign, Mail } from "lucide-react";
import { useMailStore } from "@/stores/mail-store";

type MenuLink = {
  label: string;
  href: string;
  icon: ReactNode;
};

const AI_TOOL_LINKS: MenuLink[] = [
  {
    label: "ChatGPT",
    href: "https://chatgpt.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 3.2a3.7 3.7 0 0 1 3.2 1.9l.1.1a3.7 3.7 0 0 1 4.4 5.2 3.7 3.7 0 0 1-1.9 6.6 3.7 3.7 0 0 1-6.4 1.6 3.7 3.7 0 0 1-5.2-4.4 3.7 3.7 0 0 1 1.9-6.6A3.7 3.7 0 0 1 12 3.2Z" />
        <path d="M12 7.5v9M8.1 9.8l7.8 4.5M15.9 9.8l-7.8 4.5" />
      </svg>
    ),
  },
  {
    label: "Claude",
    href: "https://claude.ai",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" stroke="#D97757" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
      </svg>
    ),
  },
  {
    label: "Gemini",
    href: "https://gemini.google.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="gemini-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="50%" stopColor="#9B72CB" />
            <stop offset="100%" stopColor="#D96570" />
          </linearGradient>
        </defs>
        <path
          d="M12 2c.6 5.1 4.9 9.4 10 10-5.1.6-9.4 4.9-10 10-.6-5.1-4.9-9.4-10-10 5.1-.6 9.4-4.9 10-10Z"
          fill="url(#gemini-grad)"
        />
      </svg>
    ),
  },
  {
    label: "Grok",
    href: "https://grok.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="6.8" />
        <path d="M5.5 18.5 18.5 5.5" />
      </svg>
    ),
  },
  {
    label: "Hugging Face",
    href: "https://huggingface.co",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#FFD21E" />
        <circle cx="9.2" cy="10.2" r="1.2" fill="#1F2937" />
        <circle cx="14.8" cy="10.2" r="1.2" fill="#1F2937" />
        <path d="M8.8 14a3.6 3.6 0 0 0 6.4 0" fill="none" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Higgsfield",
    href: "https://higgsfield.ai",
    icon: (
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-lime-400 text-neutral-950">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 15c2-5 5-5 7 0s5 5 7 0" />
        </svg>
      </span>
    ),
  },
  {
    label: "Ollama",
    href: "https://ollama.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 9V4.5l2 2h4l2-2V9a5 5 0 0 1 1.5 3.5V17a3.5 3.5 0 0 1-3.5 3.5h-4A3.5 3.5 0 0 1 6.5 17v-4.5A5 5 0 0 1 8 9Z" />
        <circle cx="10.2" cy="12.5" r="0.8" fill="currentColor" />
        <circle cx="13.8" cy="12.5" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
];

const DEV_TOOL_LINKS: MenuLink[] = [
  {
    label: "GitHub",
    href: "https://github.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    ),
  },
  {
    label: "Cloudflare",
    href: "https://www.cloudflare.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <path
          d="M17.5 16.5H6.2a3.2 3.2 0 0 1-.4-6.37A4.8 4.8 0 0 1 15 8.6a3.8 3.8 0 0 1 2.8 1.3 2.9 2.9 0 0 1-.3 6.6Z"
          fill="#F38020"
        />
        <path
          d="M18.6 11.4a2.8 2.8 0 0 1 2.9 2.8 2.3 2.3 0 0 1-2.3 2.3h-2.5l1.9-5.1Z"
          fill="#FAAE40"
        />
      </svg>
    ),
  },
  {
    label: "Vercel",
    href: "https://vercel.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 4 21.5 20h-19L12 4Z" />
      </svg>
    ),
  },
  {
    label: "Neon",
    href: "https://neon.tech",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="none" stroke="#00C885" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 19V6.5A1.5 1.5 0 0 1 6.5 5H19v13.5l-5-4.5v5H5Z" />
      </svg>
    ),
  },
  {
    label: "Docker",
    href: "https://www.docker.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="#1D63ED" aria-hidden="true">
        <path d="M13 6h2.5v2.2H13V6Zm-3 0h2.5v2.2H10V6Zm-3 2.8h2.5V11H7V8.8Zm3 0h2.5V11H10V8.8Zm3 0h2.5V11H13V8.8Zm-6-2.8h2.5v2.2H7V6Zm13.2 4.3c-.6-.4-1.7-.5-2.5-.3-.1-.9-.7-1.7-1.5-2.2l-.4-.3-.3.4c-.4.6-.5 1.5-.3 2.2.1.4.3.7.5 1H3.6c-.4 0-.6.3-.6.6 0 2.6 1.2 4.9 3.6 6 1.3.6 3 .9 4.7.9 3.6 0 6.5-1.6 7.8-4.7.7 0 2 .1 2.7-1.1.1-.1.4-.7.4-.9l-2-.9Z" />
      </svg>
    ),
  },
  {
    label: "Kubernetes",
    href: "https://kubernetes.io",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <path
          d="M12 2.5 19.4 6.1l1.8 8-5.1 6.4H7.9l-5.1-6.4 1.8-8L12 2.5Z"
          fill="#326CE5"
        />
        <circle cx="12" cy="12" r="3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
        <path
          d="M12 5.8v2.6M12 15.6v2.6M6.6 8.9l2.3 1.3M15.1 13.8l2.3 1.3M17.4 8.9l-2.3 1.3M8.9 13.8l-2.3 1.3"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "AWS",
    href: "https://aws.amazon.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <text
          x="12"
          y="12"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="700"
          fill="currentColor"
          fontFamily="system-ui, sans-serif"
        >
          aws
        </text>
        <path
          d="M5.5 15.5c4 2.8 9 2.8 13 0"
          fill="none"
          stroke="#FF9900"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M16.8 14.7 19 15.3l-.9 2"
          fill="none"
          stroke="#FF9900"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Supabase",
    href: "https://supabase.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8 shrink-0" aria-hidden="true">
        <path
          d="M13.5 21.1c-.4.5-1.3.2-1.3-.5v-7.1h7.1c1 0 1.5 1.2.9 1.9l-6.7 5.7Z"
          fill="#3ECF8E"
        />
        <path
          d="M10.5 2.9c.4-.5 1.3-.2 1.3.5v7.1H4.7c-1 0-1.5-1.2-.9-1.9l6.7-5.7Z"
          fill="#24B47E"
        />
      </svg>
    ),
  },
  {
    label: "Langcook",
    href: "https://langcook.com/",
    icon: (
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
          <path d="M6 17h12" />
        </svg>
      </span>
    ),
  },
  {
    label: "Next.js",
    href: "https://nextjs.org/showcase",
    icon: (
      <span className="bg-foreground text-background inline-flex size-8 shrink-0 items-center justify-center rounded-full">
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 18V6l10 13M17 6v8" />
        </svg>
      </span>
    ),
  },
];

const SOCIAL_LINKS: MenuLink[] = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/@CyanNium",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8" aria-hidden="true">
        <rect width="24" height="17" y="3.5" rx="4.5" fill="#FF0000" />
        <path d="M10 8.5v7l6-3.5-6-3.5Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/synscyan/",
    icon: (
      <svg viewBox="0 0 24 24" className="size-8" aria-hidden="true">
        <defs>
          <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="50%" stopColor="#DD2A7B" />
            <stop offset="100%" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)" />
        <rect
          x="6.2"
          y="6.2"
          width="11.6"
          height="11.6"
          rx="3.4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.7"
        />
        <circle
          cx="12"
          cy="12"
          r="2.7"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.7"
        />
        <circle cx="15.7" cy="8.3" r="0.9" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    label: "Threads",
    href: "https://www.threads.com/@synscyan",
    icon: (
      <span className="bg-foreground text-background inline-flex size-8 items-center justify-center rounded-lg">
        <AtSign className="size-4.5" strokeWidth={2.2} />
      </span>
    ),
  },
  {
    label: "X",
    href: "https://x.com/CyanNium",
    icon: (
      <span className="bg-foreground text-background inline-flex size-8 items-center justify-center rounded-lg">
        <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </span>
    ),
  },
];

// 아이콘은 size-8(32px)로 정의되어 있어 푸터에서는 20px로 축소해 보여 준다.
function SmallIcon({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block size-5 shrink-0">
      <span className="absolute top-0 left-0 inline-flex origin-top-left scale-[0.625]">
        {children}
      </span>
    </span>
  );
}

function FooterLinkSection({ title, links }: { title: string; links: MenuLink[] }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      {/* 위에서 아래로 5개씩 채운 뒤 다음 열로 넘어간다. */}
      <ul className="mt-3 grid grid-flow-col grid-rows-5 gap-x-10 gap-y-2.5">
        {links.map((item) => (
          <li key={item.label}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground flex items-center gap-2.5 text-sm transition-colors"
            >
              <SmallIcon>{item.icon}</SmallIcon>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const setMailOpen = useMailStore((state) => state.setOpen);

  return (
    <footer className="border-border shrink-0 border-t">
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-10 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/logo/n.png" alt="" width={32} height={32} className="size-8 dark:invert" />
            <span className="text-lg font-bold tracking-tight">CyanNium</span>
          </div>
          <div className="mt-5 flex items-center gap-3">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="transition-opacity hover:opacity-70"
              >
                <SmallIcon>{item.icon}</SmallIcon>
              </a>
            ))}
            <button
              type="button"
              onClick={() => setMailOpen(true)}
              aria-label="Email"
              className="transition-opacity hover:opacity-70"
            >
              <SmallIcon>
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-sky-500 text-white">
                  <Mail className="size-4.5" />
                </span>
              </SmallIcon>
            </button>
          </div>
          <p className="text-muted-foreground mt-6 text-xs">© CyanNium</p>
        </div>

        <FooterLinkSection title="개발 도구" links={DEV_TOOL_LINKS} />
        <FooterLinkSection title="AI 도구" links={AI_TOOL_LINKS} />
      </div>
    </footer>
  );
}
