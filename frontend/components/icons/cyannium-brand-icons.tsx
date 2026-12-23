// 푸터 소셜 배지와 개발·AI 도구 아이콘. 원색 대신 청록 단색으로 그린다.
// Langcook·Next.js·Higgsfield의 파인 부분은 --cutout-bg(바탕색)로 칠한다.
// 색은 currentColor를 따르고, .duo-fill 조각은 globals.css의 --duo-fill 색으로 칠한다.

type IconProps = { className?: string };

export function YouTubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.2 8.2a2.5 2.5 0 0 0-1.76-1.77C17.88 6 12 6 12 6s-5.88 0-7.44.43A2.5 2.5 0 0 0 2.8 8.2C2.4 9.77 2.4 12 2.4 12s0 2.23.4 3.8a2.5 2.5 0 0 0 1.76 1.77C6.12 18 12 18 12 18s5.88 0 7.44-.43a2.5 2.5 0 0 0 1.76-1.77c.4-1.57.4-3.8.4-3.8s0-2.23-.4-3.8ZM10.1 14.8V9.2l4.9 2.8-4.9 2.8Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.8" /><circle cx="12" cy="12" r="3.9" /><circle cx="17.1" cy="6.9" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ThreadsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16.2 12.2a4.1 4.1 0 1 1-4.1-4.2c2.1 0 3.7 1.3 4.1 3.4" /><path d="M16.2 10.6v2.1c0 1.3.8 2.1 1.9 2.1 1.3 0 2.1-1.1 2.1-3.1 0-4.4-3.2-7.5-8-7.5-4.8 0-8.2 3.3-8.2 8s3.4 8 8.3 8c2.6 0 4.7-.8 6.2-2.2" />
    </svg>
  );
}

export function XIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.9 4h2.8l-6.1 7 7.2 9h-5.6l-4.4-5.7L6.8 20H4l6.5-7.5L3.6 4h5.8l4 5.2L17.9 4Zm-1 14.3h1.5L8.6 5.6H6.9l10 12.7Z" />
    </svg>
  );
}

export function EmailIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.6" /><path d="m3.5 6.8 8.5 6.2 8.5-6.2" />
    </svg>
  );
}

export function GitHubIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.4a9.6 9.6 0 0 0-3.04 18.71c.48.09.66-.21.66-.46v-1.64c-2.67.58-3.23-1.14-3.23-1.14-.44-1.11-1.07-1.4-1.07-1.4-.87-.6.07-.59.07-.59.96.07 1.47.99 1.47.99.86 1.47 2.25 1.04 2.8.8.09-.62.34-1.04.61-1.28-2.13-.24-4.37-1.06-4.37-4.73 0-1.05.37-1.9.99-2.57-.1-.24-.43-1.22.09-2.54 0 0 .81-.26 2.64.98a9.2 9.2 0 0 1 4.82 0c1.83-1.24 2.64-.98 2.64-.98.52 1.32.19 2.3.09 2.54.62.67.99 1.52.99 2.57 0 3.68-2.25 4.49-4.39 4.72.35.3.66.89.66 1.79v2.66c0 .26.17.56.66.46A9.6 9.6 0 0 0 12 2.4Z" />
    </svg>
  );
}

export function CloudflareIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.9 16.5H6.2a3.7 3.7 0 0 1-.4-7.38 5.2 5.2 0 0 1 10.02-1.18 3.6 3.6 0 0 1 4.24 3.55c.03.16.05.33.05.5a3.5 3.5 0 0 1-3.21 4.51Z" />
    </svg>
  );
}

export function VercelIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 4.4 21 19.6H3L12 4.4Z" />
    </svg>
  );
}

export function NeonIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M6.2 3.5h11.6A2.7 2.7 0 0 1 20.5 6.2v11.9c0 1.4-1.7 2.1-2.7 1.1l-3.9-4v4.3a1 1 0 0 1-1 1H6.2a2.7 2.7 0 0 1-2.7-2.7V6.2a2.7 2.7 0 0 1 2.7-2.7Zm0 2.5a.2.2 0 0 0-.2.2v11.6c0 .11.09.2.2.2h5.2v-5.7c0-1.4 1.7-2.1 2.7-1.1l3.9 3.9V6.2a.2.2 0 0 0-.2-.2H6.2Z" />
    </svg>
  );
}

export function DockerIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6.5" y="6.8" width="2.5" height="2.2" rx="0.3" /><rect x="9.6" y="6.8" width="2.5" height="2.2" rx="0.3" /><rect x="3.4" y="9.6" width="2.5" height="2.2" rx="0.3" /><rect x="6.5" y="9.6" width="2.5" height="2.2" rx="0.3" /><rect x="9.6" y="9.6" width="2.5" height="2.2" rx="0.3" /><rect x="12.7" y="9.6" width="2.5" height="2.2" rx="0.3" /><rect x="9.6" y="4" width="2.5" height="2.2" rx="0.3" /><path d="M21.4 11.4c-.6-.4-1.8-.5-2.6-.2-.2-.9-.9-1.6-1.7-2l-.4-.2-.2.4c-.4.8-.5 2.2.1 3.1-.4.2-1 .4-1.8.4H2.4l-.1.5c-.2 1.8.1 3.7 1.1 5 1.1 1.4 2.8 2 5.2 2 4.9 0 8.5-2.2 10.3-6.4.8 0 2.3 0 3.1-1.6l.1-.3-.7-.7Z" />
    </svg>
  );
}

export function KubernetesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polygon points="12,3 19,6.4 20.7,14 15.9,20 8.1,20 3.3,14 5,6.4" /><circle cx="12" cy="12" r="2.8" /><path d="M12 3v6.2M19 6.4l-4.6 3.8M20.7 14l-5.9-1.3M15.9 20l-2.6-5.5M8.1 20l2.6-5.5M3.3 14l5.9-1.3M5 6.4l4.6 3.8" />
    </svg>
  );
}

export function AwsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 14.5c4.6 3.1 10.6 3.2 15.3.4" /><path d="M17.2 13.8h2.7v2.7" /><text x="12" y="12" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="7.8" fontWeight="800" fill="currentColor" stroke="none">aws</text>
    </svg>
  );
}

export function SupabaseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.3 20.8c-.45.56-1.35.24-1.35-.47V13.2h6.8c.82 0 1.27.95.74 1.59l-6.19 6.01Z" /><path d="M10.7 3.2c.45-.56 1.35-.24 1.35.47v7.13H5.25c-.82 0-1.27-.95-.74-1.59l6.19-6.01Z" opacity="0.68" />
    </svg>
  );
}

export function LangcookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" /><path d="M8.6 15.2h6.8v1.6a.6.6 0 0 1-.6.6H9.2a.6.6 0 0 1-.6-.6v-1.6Z" fill="var(--cutout-bg)" /><path d="M8.4 14.1a2.4 2.4 0 0 1 .4-4.76 3.2 3.2 0 0 1 6.4 0 2.4 2.4 0 0 1 .4 4.76Z" fill="var(--cutout-bg)" />
    </svg>
  );
}

export function NextjsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" /><path d="M8.6 16.5V7.5h1.6l5.6 8.3-.9.9-4.7-7v6.8H8.6Zm5.5-9h1.4v5.7l-1.4-2.1V7.5Z" fill="var(--cutout-bg)" />
    </svg>
  );
}

export function ChatGptIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" /><path d="M12 3.2c2.1 0 3.7 1.7 3.7 3.7v2.4M19.6 7.6c1.05 1.8.4 4.1-1.4 5.1l-2.1 1.2M19.6 16.4c-1.05 1.8-3.3 2.4-5.1 1.4l-2.1-1.2M12 20.8c-2.1 0-3.7-1.7-3.7-3.7v-2.4M4.4 16.4c-1.05-1.8-.4-4.1 1.4-5.1l2.1-1.2M4.4 7.6c1.05-1.8 3.3-2.4 5.1-1.4l2.1 1.2" />
    </svg>
  );
}

export function ClaudeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18M9.3 3.9l5.4 16.2M20.1 9.3 3.9 14.7" />
    </svg>
  );
}

export function GeminiIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.4C12 8.2 15.8 12 21.6 12 15.8 12 12 15.8 12 21.6 12 15.8 8.2 12 2.4 12 8.2 12 12 8.2 12 2.4Z" />
    </svg>
  );
}

export function GrokIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" /><path d="M5.5 18.5 18.5 5.5" />
    </svg>
  );
}

export function HuggingFaceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" /><circle cx="9.2" cy="10.2" r="1" fill="currentColor" stroke="none" /><circle cx="14.8" cy="10.2" r="1" fill="currentColor" stroke="none" /><path d="M8.5 13.8c1 1.7 2.2 2.4 3.5 2.4s2.5-.7 3.5-2.4" />
    </svg>
  );
}

export function HiggsfieldIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" /><path d="M7.2 12.6c1.2-2.4 2.8-2.4 4.2 0 1.3 2.4 2.9 2.4 4.2 0 .4-.7.8-1.1 1.2-1.2" fill="none" stroke="var(--cutout-bg)" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function OllamaIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8.5 8.5V4.8c0-1 1.2-1.4 1.8-.6L11.5 6h1l1.2-1.8c.6-.8 1.8-.4 1.8.6v3.7" /><path d="M7.5 19.5c0-2.5-.8-4-.8-6.4 0-3.1 2.3-5.2 5.3-5.2s5.3 2.1 5.3 5.2c0 2.4-.8 3.9-.8 6.4" /><circle cx="9.8" cy="12" r="0.9" fill="currentColor" stroke="none" /><circle cx="14.2" cy="12" r="0.9" fill="currentColor" stroke="none" /><ellipse cx="12" cy="14.8" rx="2.6" ry="1.8" /><path d="M12 14.3v1" />
    </svg>
  );
}
