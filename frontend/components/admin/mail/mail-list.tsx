import { ChevronDown } from "lucide-react";
import { Accordion } from "radix-ui";
import Pagination from "./pagination";
import type { MailItem } from "./sample-mails";

const PAGE_SIZE = 20;

const DATE_FORMAT = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function MailList({
  mails,
  page,
  onPageChange,
}: {
  mails: MailItem[];
  page: number;
  onPageChange: (page: number) => void;
}) {
  if (mails.length === 0) {
    return (
      <p className="text-muted-foreground py-16 text-center text-sm">메일이 없습니다.</p>
    );
  }

  const start = (page - 1) * PAGE_SIZE;

  return (
    <div className="space-y-5">
      {/* 페이지를 옮기면 펼친 메일을 닫고 새로 시작한다. */}
      <Accordion.Root
        key={page}
        type="single"
        collapsible
        className="border-border bg-card overflow-hidden rounded-xl border"
      >
        {mails.slice(start, start + PAGE_SIZE).map((mail) => (
          <Accordion.Item
            key={mail.id}
            value={mail.id}
            className="border-border border-b last:border-b-0"
          >
            <Accordion.Header>
              <Accordion.Trigger className="group hover:bg-muted data-[state=open]:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
                  <span className="text-muted-foreground truncate sm:w-48 sm:shrink-0">
                    {mail.from}
                  </span>
                  <span className="truncate font-semibold sm:flex-1">{mail.subject}</span>
                  <time
                    dateTime={mail.received_at}
                    className="text-muted-foreground shrink-0 text-xs tabular-nums"
                  >
                    {DATE_FORMAT.format(new Date(mail.received_at))}
                  </time>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden">
              <p className="border-border border-t px-4 py-5 text-sm leading-relaxed break-words whitespace-pre-wrap">
                {mail.body}
              </p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <Pagination
        page={page}
        pageCount={Math.ceil(mails.length / PAGE_SIZE)}
        onChange={onPageChange}
      />
    </div>
  );
}
