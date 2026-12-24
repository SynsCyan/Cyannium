import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PersonaFeature } from "./persona-features";

// 페르소나 목록 화면의 카드. number는 카드 왼쪽 위에 보이는 순서 번호.
export default function PersonaFeatureCard({
  feature,
  number,
}: {
  feature: PersonaFeature;
  number: number;
}) {
  const { title, description, href } = feature;
  const body = (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <span className="text-faint font-mono text-[11px]">{String(number).padStart(2, "0")}</span>
        {href ? (
          <span className="bg-primary text-primary-foreground flex items-center gap-1 rounded-full border border-transparent px-2.5 py-1 text-xs font-semibold">
            시작하기
            <ArrowUpRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        ) : (
          <span className="border-border bg-surface-subtle text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium">
            준비 중
          </span>
        )}
      </div>
      <h2 className="mb-1.5 text-[17px] leading-snug font-bold break-keep">{title}</h2>
      <p className="text-muted-foreground text-sm leading-relaxed break-keep">{description}</p>
    </>
  );

  if (!href) {
    return <div className="border-border bg-card h-full rounded-2xl border p-5">{body}</div>;
  }
  return (
    <Link
      href={href}
      className="cy-card group focus-visible:ring-ring block h-full rounded-2xl p-5 outline-none focus-visible:ring-2"
    >
      {body}
    </Link>
  );
}
