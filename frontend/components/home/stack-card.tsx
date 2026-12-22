const STACK_GROUPS = [
  { title: "Backend / ML", tags: ["Python", "FastAPI", "scikit-learn", "XGBoost"] },
  { title: "Frontend", tags: ["Next.js", "TypeScript", "Tailwind", "shadcn/ui"] },
  { title: "Infra", tags: ["Vercel", "Supabase", "Cloudflare", "GitHub"] },
];

export default function StackCard() {
  return (
    <section className="cy-card flex flex-col justify-between rounded-2xl p-5">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-faint font-mono text-[11px] font-semibold">STACK</span>
          <span className="text-faint font-mono text-[10.5px]">WORKFLOW</span>
        </div>
        <div className="space-y-4">
          {STACK_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="text-muted-foreground mb-2 text-xs font-semibold">{group.title}</div>
              <ul className="flex flex-wrap gap-1.5">
                {group.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border-border bg-surface-subtle rounded-md border px-2.5 py-1 font-mono text-[11px]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-border mt-5 flex items-center justify-between border-t pt-3">
        <span className="text-mint-ink inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          DEPLOY: READY
        </span>
        <div className="cy-slash border-border h-3 w-20 rounded border" />
      </div>
    </section>
  );
}
