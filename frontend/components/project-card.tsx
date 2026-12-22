import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type Project = {
  href: string;
  category: string;
  title: [string, string];
  description: string;
  tags: string[];
};

// 홈 화면 벤토 그리드의 프로젝트 카드. number는 카드 오른쪽 위에 보이는 순서 번호.
export default function ProjectCard({
  project,
  number,
  highlight = false,
}: {
  project: Project;
  number: number;
  highlight?: boolean;
}) {
  const { href, category, title, description, tags } = project;

  return (
    <Link href={href} className="cy-card group flex flex-col overflow-hidden rounded-2xl">
      {highlight && <div className="cy-slash border-border h-2 border-b" />}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between">
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
              highlight
                ? "bg-mint-badge text-mint-ink"
                : "border-border bg-surface-subtle text-muted-foreground border"
            }`}
          >
            {category}
          </span>
          <span className="text-faint font-mono text-[11px]">
            {String(number).padStart(2, "0")}
          </span>
        </div>
        <h2 className="mb-1.5 text-[17px] leading-snug font-bold break-keep">
          {title[0]}
          <br />
          {title[1]}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed break-keep">{description}</p>
        <div className="border-border mt-auto flex items-center justify-between gap-3 border-t pt-3 font-mono text-[11px]">
          <span className="text-faint">{tags.join(" · ")}</span>
          <ArrowRight
            className="text-mint-ink size-4 shrink-0 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
