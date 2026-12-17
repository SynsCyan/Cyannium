import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type Project = {
  href: string;
  category: string;
  title: [string, string];
  description: string;
  tags: string[];
};

export default function ProjectCard({ project }: { project: Project }) {
  const { href, category, title, description, tags } = project;

  return (
    <Link
      href={href}
      className="group bg-card text-card-foreground flex flex-col rounded-2xl px-6 py-8 shadow-xs transition-shadow hover:shadow-md"
    >
      <p className="text-muted-foreground text-center text-xs">
        <span className="text-foreground font-semibold">{category}</span>
        <span className="mx-2.5">·</span>
        실습 프로젝트
      </p>
      <h2 className="mt-4 text-center text-xl leading-relaxed font-bold tracking-tight break-keep">
        {title[0]}
        <br />
        {title[1]}
      </h2>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed break-keep">
        {description}
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag} className="bg-muted rounded-md px-2.5 py-1.5 text-xs">
            {tag}
          </li>
        ))}
      </ul>
      <span className="mt-auto flex items-center gap-2.5 pt-10 text-sm font-semibold">
        <span className="underline underline-offset-4">프로젝트 상세보기</span>
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
