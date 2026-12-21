import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// 한 번에 보여 줄 페이지 번호 개수
const BLOCK_SIZE = 10;

export default function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  const first = Math.floor((page - 1) / BLOCK_SIZE) * BLOCK_SIZE + 1;
  const last = Math.min(first + BLOCK_SIZE - 1, pageCount);
  const pages = Array.from({ length: last - first + 1 }, (_, index) => first + index);

  return (
    <nav aria-label="메일 페이지" className="flex flex-wrap items-center justify-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label="이전 페이지 묶음"
        disabled={first === 1}
        onClick={() => onChange(first - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      {pages.map((number) => (
        <Button
          key={number}
          variant={number === page ? "default" : "ghost"}
          size="icon"
          aria-label={`${number}페이지`}
          aria-current={number === page ? "page" : undefined}
          className="tabular-nums"
          onClick={() => onChange(number)}
        >
          {number}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon"
        aria-label="다음 페이지 묶음"
        disabled={last === pageCount}
        onClick={() => onChange(last + 1)}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}
