// 헤더 버튼과 앱 메뉴(드롭다운) 아이콘. 선 두께 1.75로 통일했다.
// 색은 currentColor를 따르고, .duo-fill 조각은 globals.css의 --duo-fill 색으로 칠한다.

type IconProps = { className?: string };

export function ThemeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7.2" /><path d="m20 20-3.9-3.9" />
    </svg>
  );
}

export function GridIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="1.65" /><circle cx="12" cy="6" r="1.65" /><circle cx="18" cy="6" r="1.65" /><circle cx="6" cy="12" r="1.65" /><circle cx="12" cy="12" r="1.65" /><circle cx="18" cy="12" r="1.65" /><circle cx="6" cy="18" r="1.65" /><circle cx="12" cy="18" r="1.65" /><circle cx="18" cy="18" r="1.65" />
    </svg>
  );
}

export function LogoutIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path className="duo-fill" d="M5.8 4h3.7v16H5.8A1.8 1.8 0 0 1 4 18.2V5.8A1.8 1.8 0 0 1 5.8 4Z" stroke="none" /><path d="M9.5 20H5.8A1.8 1.8 0 0 1 4 18.2V5.8A1.8 1.8 0 0 1 5.8 4h3.7" /><path d="m15.8 16.2 4.2-4.2-4.2-4.2" /><path d="M20 12H9.5" />
    </svg>
  );
}

export function LoginIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle className="duo-fill" cx="12" cy="8.2" r="3.6" stroke="none" /><circle cx="12" cy="8.2" r="3.6" /><path d="M5 19.6a7 7 0 0 1 14 0" />
    </svg>
  );
}

export function FeatureShipIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path className="duo-fill" d="M3.5 13h17l-2.1 4a1.6 1.6 0 0 1-1.4.8H7a1.6 1.6 0 0 1-1.4-.8L3.5 13Z" stroke="none" /><path d="M8.5 9V5.8A.8.8 0 0 1 9.3 5h1.6a.8.8 0 0 1 .8.8V9" /><path d="M13.5 9V6.5a.8.8 0 0 1 .8-.8h1.2a.8.8 0 0 1 .8.8V9" /><path d="M6.2 13v-2.6A1.4 1.4 0 0 1 7.6 9h8.8a1.4 1.4 0 0 1 1.4 1.4V13" /><path d="M3.5 13h17l-2.1 4a1.6 1.6 0 0 1-1.4.8H7a1.6 1.6 0 0 1-1.4-.8L3.5 13Z" /><path d="M3 20.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" />
    </svg>
  );
}

export function SajuDiamondIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect className="duo-fill" x="6" y="6" width="12" height="12" rx="1.6" transform="rotate(45 12 12)" stroke="none" /><rect x="6" y="6" width="12" height="12" rx="1.6" transform="rotate(45 12 12)" /><path d="M12 6.8v10.4M6.8 12h10.4" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function AdminIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path className="duo-fill" d="M12 3.3 5 6.3v5.3c0 4.5 3 8 7 9.2 4-1.2 7-4.7 7-9.2V6.3L12 3.3Z" stroke="none" /><path d="M12 3.3 5 6.3v5.3c0 4.5 3 8 7 9.2 4-1.2 7-4.7 7-9.2V6.3L12 3.3Z" /><path d="m9.2 12.1 2 2 3.8-3.8" />
    </svg>
  );
}
