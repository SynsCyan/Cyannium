"use client";

import { useRef, useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function TableOfContents({
  sections,
}: {
  sections: readonly { id: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  const targetId = useRef<string | null>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="h-10 gap-2 rounded-2xl px-4 font-semibold">
          <Menu className="size-4" aria-hidden="true" />
          목차 보기
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="rounded-2xl p-2"
        onCloseAutoFocus={(event) => {
          // 닫힐 때 포커스가 버튼으로 돌아가면 이동이 취소되므로, 닫힌 뒤에 직접 이동한다.
          if (!targetId.current) return;
          event.preventDefault();
          document.getElementById(targetId.current)?.scrollIntoView();
          targetId.current = null;
        }}
      >
        <nav aria-label="목차" className="flex flex-col">
          {sections.map(({ id, title }, index) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => {
                targetId.current = id;
                setOpen(false);
              }}
              className="hover:bg-muted rounded-xl px-3 py-2 transition-colors"
            >
              <span className="text-muted-foreground mr-2 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              {title}
            </a>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  );
}
