"use client";

import type { ComponentType } from "react";
import NLogo from "@/components/brand/n-logo";
import {
  AwsIcon,
  ChatGptIcon,
  ClaudeIcon,
  CloudflareIcon,
  DockerIcon,
  EmailIcon,
  GeminiIcon,
  GitHubIcon,
  GrokIcon,
  HiggsfieldIcon,
  HuggingFaceIcon,
  InstagramIcon,
  KubernetesIcon,
  LangcookIcon,
  NeonIcon,
  NextjsIcon,
  OllamaIcon,
  SupabaseIcon,
  ThreadsIcon,
  VercelIcon,
  XIcon,
  YouTubeIcon,
} from "@/components/icons/cyannium-brand-icons";
import { useMailStore } from "@/stores/mail-store";

type MenuLink = {
  label: string;
  href: string;
  Icon: ComponentType<{ className?: string }>;
};

const AI_TOOL_LINKS: MenuLink[] = [
  { label: "ChatGPT", href: "https://chatgpt.com", Icon: ChatGptIcon },
  { label: "Claude", href: "https://claude.ai", Icon: ClaudeIcon },
  { label: "Gemini", href: "https://gemini.google.com", Icon: GeminiIcon },
  { label: "Grok", href: "https://grok.com", Icon: GrokIcon },
  { label: "Hugging Face", href: "https://huggingface.co", Icon: HuggingFaceIcon },
  { label: "Higgsfield", href: "https://higgsfield.ai", Icon: HiggsfieldIcon },
  { label: "Ollama", href: "https://ollama.com", Icon: OllamaIcon },
];

const DEV_TOOL_LINKS: MenuLink[] = [
  { label: "GitHub", href: "https://github.com", Icon: GitHubIcon },
  { label: "Cloudflare", href: "https://www.cloudflare.com", Icon: CloudflareIcon },
  { label: "Vercel", href: "https://vercel.com", Icon: VercelIcon },
  { label: "Neon", href: "https://neon.tech", Icon: NeonIcon },
  { label: "Docker", href: "https://www.docker.com", Icon: DockerIcon },
  { label: "Kubernetes", href: "https://kubernetes.io", Icon: KubernetesIcon },
  { label: "AWS", href: "https://aws.amazon.com", Icon: AwsIcon },
  { label: "Supabase", href: "https://supabase.com", Icon: SupabaseIcon },
  { label: "Langcook", href: "https://langcook.com/", Icon: LangcookIcon },
  { label: "Next.js", href: "https://nextjs.org/showcase", Icon: NextjsIcon },
];

const SOCIAL_LINKS: MenuLink[] = [
  { label: "YouTube", href: "https://www.youtube.com/@CyanNium", Icon: YouTubeIcon },
  { label: "Instagram", href: "https://www.instagram.com/synscyan/", Icon: InstagramIcon },
  { label: "Threads", href: "https://www.threads.com/@synscyan", Icon: ThreadsIcon },
  { label: "X", href: "https://x.com/CyanNium", Icon: XIcon },
];

// 소셜 배지: 평소에는 청록 단색, 마우스를 올리면 딥 틸 바탕 + 민트 글리프.
const SOCIAL_BADGE_CLASS =
  "inline-flex size-8 items-center justify-center rounded-[9px] border border-[var(--social-border)] bg-[var(--social-bg)] text-[var(--social-fg)] transition-all duration-150 hover:-translate-y-px hover:border-primary hover:bg-[var(--social-hover-bg)] hover:text-[var(--social-hover-fg)]";

function FooterLinkSection({ title, links }: { title: string; links: MenuLink[] }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      {/* 위에서 아래로 5개씩 채운 뒤 다음 열로 넘어간다. */}
      <ul className="mt-3 grid grid-flow-col grid-rows-5 gap-x-10 gap-y-2.5">
        {links.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group text-muted-foreground hover:text-primary flex items-center gap-2 text-sm transition-colors duration-150"
            >
              <Icon className="size-[18px] shrink-0 text-[var(--tool-default)] transition-all duration-150 group-hover:scale-[1.06] group-hover:text-[var(--tool-hover)]" />
              {label}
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
            <NLogo className="h-8 w-auto" />
            <span className="text-lg font-bold tracking-tight">CyanNium</span>
          </div>
          <div className="mt-5 flex items-center gap-2.5">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={SOCIAL_BADGE_CLASS}
              >
                <Icon className="size-4" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => setMailOpen(true)}
              aria-label="Email"
              className={SOCIAL_BADGE_CLASS}
            >
              <EmailIcon className="size-4" />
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
