"use client";

import { useEffect, useState } from "react";
import { Download, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/lib/auth-fetch";
import {
  emailAddress,
  errorMessage,
  formatDate,
  formatSize,
  type MailDetail as Detail,
  type ReplyDraft,
} from "./types";

// 받은 HTML은 스크립트·폼·같은 출처 접근을 막은 iframe 안에서만 보여 준다.
function htmlDocument(html: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data: cid:; style-src 'unsafe-inline'; font-src https: data:">
<base target="_blank"><style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;font-size:14px;line-height:1.6;word-break:break-word}img{max-width:100%;height:auto}</style>
</head><body>${html}</body></html>`;
}

function replyDraft(mail: Detail): ReplyDraft {
  const to = emailAddress(mail.reply_to[0] ?? mail.sender);
  const subject = /^re:/i.test(mail.subject) ? mail.subject : `Re: ${mail.subject}`;
  const quoted = (mail.text ?? "")
    .trim()
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
  const body = `\n\n${formatDate(mail.received_at)}, ${mail.sender} 님이 작성:\n${quoted}`;
  return { to, subject, body, inReplyTo: mail.message_id };
}

export default function MailDetail({
  mailId,
  onReply,
}: {
  mailId: string;
  onReply: (draft: ReplyDraft) => void;
}) {
  const [mail, setMail] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHtml, setShowHtml] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await authFetch(`/admin/mail/inbox/${encodeURIComponent(mailId)}`);
        if (!response.ok) throw new Error(await errorMessage(response, "메일을 불러오지 못했습니다."));
        const data: Detail = await response.json();
        if (active) setMail(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.");
      }
    })();
    return () => {
      active = false;
    };
  }, [mailId]);

  if (error) {
    return (
      <p role="alert" className="text-destructive px-4 py-5 text-sm">
        {error}
      </p>
    );
  }
  if (!mail) {
    return <p className="text-muted-foreground px-4 py-5 text-sm">불러오는 중...</p>;
  }

  const hasHtml = Boolean(mail.html);
  const hasText = Boolean(mail.text?.trim());

  return (
    <div className="space-y-4 px-4 py-5 text-sm">
      <dl className="text-muted-foreground grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        <dt>보낸 사람</dt>
        <dd className="text-foreground break-all">{mail.sender}</dd>
        <dt>받는 사람</dt>
        <dd className="break-all">{mail.to.join(", ")}</dd>
        {mail.cc.length > 0 && (
          <>
            <dt>참조</dt>
            <dd className="break-all">{mail.cc.join(", ")}</dd>
          </>
        )}
        <dt>받은 시각</dt>
        <dd>{formatDate(mail.received_at)}</dd>
      </dl>

      {hasHtml && hasText && (
        <div className="flex gap-2">
          <Button size="sm" variant={showHtml ? "default" : "outline"} onClick={() => setShowHtml(true)}>
            서식 있게 보기
          </Button>
          <Button size="sm" variant={showHtml ? "outline" : "default"} onClick={() => setShowHtml(false)}>
            텍스트로 보기
          </Button>
        </div>
      )}

      {hasHtml && (showHtml || !hasText) ? (
        <iframe
          title={`메일 본문: ${mail.subject}`}
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          srcDoc={htmlDocument(mail.html ?? "")}
          className="border-border h-96 w-full rounded-lg border bg-white"
        />
      ) : (
        <p className="leading-relaxed break-words whitespace-pre-wrap">
          {hasText ? mail.text : "(본문 없음)"}
        </p>
      )}

      {mail.attachments.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {mail.attachments.map((file) => (
            <li key={file.id}>
              {file.download_url ? (
                <a
                  href={file.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-border bg-muted/50 hover:bg-muted inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs"
                >
                  <Download aria-hidden="true" className="size-3.5" />
                  <span className="max-w-52 truncate">{file.filename}</span>
                  <span className="text-muted-foreground">{formatSize(file.size)}</span>
                </a>
              ) : (
                <span className="text-muted-foreground text-xs">{file.filename}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end">
        <Button size="sm" onClick={() => onReply(replyDraft(mail))}>
          <Reply aria-hidden="true" />
          답장
        </Button>
      </div>
    </div>
  );
}
