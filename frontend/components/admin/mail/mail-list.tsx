import { ChevronDown, Paperclip } from "lucide-react";
import { Accordion } from "radix-ui";
import MailDetail from "./mail-detail";
import { formatDate, type MailSummary, type ReplyDraft } from "./types";

export default function MailList({
  mails,
  pageKey,
  onReply,
}: {
  mails: MailSummary[];
  // 페이지가 바뀌면 펼친 메일을 닫는다.
  pageKey: string;
  onReply: (draft: ReplyDraft) => void;
}) {
  if (mails.length === 0) {
    return (
      <p className="text-muted-foreground py-16 text-center text-sm">받은 메일이 없습니다.</p>
    );
  }

  return (
    <Accordion.Root
      key={pageKey}
      type="single"
      collapsible
      className="border-border bg-card overflow-hidden rounded-xl border"
    >
      {mails.map((mail) => (
        <Accordion.Item
          key={mail.id}
          value={mail.id}
          className="border-border border-b last:border-b-0"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group hover:bg-muted data-[state=open]:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
                <span className="text-muted-foreground truncate sm:w-48 sm:shrink-0">
                  {mail.sender}
                </span>
                <span className="flex min-w-0 items-center gap-1.5 font-semibold sm:flex-1">
                  <span className="truncate">{mail.subject}</span>
                  {mail.attachment_count > 0 && (
                    <Paperclip
                      aria-label={`첨부파일 ${mail.attachment_count}개`}
                      className="text-muted-foreground size-3.5 shrink-0"
                    />
                  )}
                </span>
                <time
                  dateTime={mail.received_at}
                  className="text-muted-foreground shrink-0 text-xs tabular-nums"
                >
                  {formatDate(mail.received_at)}
                </time>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          {/* 펼칠 때만 본문을 불러온다. */}
          <Accordion.Content className="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up border-border overflow-hidden border-t">
            <MailDetail mailId={mail.id} onReply={onReply} />
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
