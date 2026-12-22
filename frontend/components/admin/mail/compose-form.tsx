"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { FileText, Paperclip, Reply, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authFetch } from "@/lib/auth-fetch";
import { errorMessage, type ReplyDraft } from "./types";

const MAX_ATTACHMENTS = 3;
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

// 받은편지함과 쓰기 화면을 오가도 쓰던 내용이 남도록, 입력 상태는 화면 밖에서 이 훅으로 보관한다.
// initialTo: 주소록에서 "메일 쓰기"로 들어오면 받는 사람을 미리 채운다.
export function useComposeForm(initialTo = "") {
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [inReplyTo, setInReplyTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  function reset() {
    setTo("");
    setSubject("");
    setBody("");
    setFiles([]);
    setInReplyTo(null);
  }

  // 받은 메일의 답장 버튼을 누르면 받는 사람·제목·인용을 채운다.
  function startReply(draft: ReplyDraft) {
    setTo(draft.to);
    setSubject(draft.subject);
    setBody(draft.body);
    setFiles([]);
    setInReplyTo(draft.inReplyTo || null);
    setError(null);
    setSentMessage(null);
  }

  function edit(change: () => void) {
    change();
    setError(null);
    setSentMessage(null);
  }

  function handleFilePick(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selected.length) return;
    setError(null);
    setFiles((previous) => {
      const remaining = MAX_ATTACHMENTS - previous.length;
      if (remaining <= 0) {
        setError(`첨부파일은 최대 ${MAX_ATTACHMENTS}개까지 첨부할 수 있습니다.`);
        return previous;
      }
      if (selected.length > remaining) {
        setError(`최대 ${MAX_ATTACHMENTS}개까지만 첨부되어 일부 파일이 제외되었습니다.`);
      }
      return [...previous, ...selected.slice(0, remaining)];
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES) {
      setError("첨부파일은 모두 합쳐 20MB까지 보낼 수 있습니다.");
      return;
    }

    setError(null);
    setSentMessage(null);
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("to", to.trim());
      formData.append("subject", subject.trim());
      formData.append("body", body);
      if (inReplyTo) formData.append("in_reply_to", inReplyTo);
      for (const file of files) formData.append("files", file);

      const response = await authFetch("/admin/mail/send", { method: "POST", body: formData });
      if (!response.ok) throw new Error(await errorMessage(response, "메일 전송에 실패했습니다."));
      const data = await response.json();
      setSentMessage(`${to.trim()}에게 ${data.message ?? "메일을 보냈습니다."}`);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.");
    } finally {
      setSending(false);
    }
  }

  const canSubmit = to.trim().length > 0 && subject.trim().length > 0 && body.trim().length > 0 && !sending;

  return {
    to,
    subject,
    body,
    files,
    inReplyTo,
    sending,
    error,
    sentMessage,
    canSubmit,
    setTo: (value: string) => edit(() => setTo(value)),
    setSubject: (value: string) => edit(() => setSubject(value)),
    setBody: (value: string) => edit(() => setBody(value)),
    removeFile: (index: number) => edit(() => setFiles((previous) => previous.filter((_, i) => i !== index))),
    cancelReply: () => edit(() => setInReplyTo(null)),
    startReply,
    handleFilePick,
    handleSubmit,
  };
}

export default function ComposeForm({ compose }: { compose: ReturnType<typeof useComposeForm> }) {
  const toId = useId();
  const subjectId = useId();
  const bodyId = useId();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { files, sending } = compose;

  return (
    <form onSubmit={compose.handleSubmit} className="space-y-4">
      <p className="text-muted-foreground text-sm">
        CyanNium(hi@cyannium.com) 이름으로 보냅니다. 받는 사람이 답장하면 받은편지함으로 들어옵니다.
      </p>

      {compose.inReplyTo && (
        <div className="bg-muted/50 flex items-center gap-2 rounded-md px-3 py-2 text-xs">
          <Reply aria-hidden="true" className="size-3.5" />
          <span className="flex-1">받은 메일에 대한 답장으로 보냅니다.</span>
          <button type="button" onClick={compose.cancelReply} className="text-muted-foreground hover:text-foreground underline">
            새 메일로 보내기
          </button>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={toId}>받는 사람</Label>
        <Input
          id={toId}
          type="email"
          placeholder="someone@example.com"
          value={compose.to}
          onChange={(event) => compose.setTo(event.target.value)}
          disabled={sending}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={subjectId}>제목</Label>
        <Input
          id={subjectId}
          maxLength={200}
          placeholder="제목을 입력하세요"
          value={compose.subject}
          onChange={(event) => compose.setSubject(event.target.value)}
          disabled={sending}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={bodyId}>내용</Label>
        <Textarea
          id={bodyId}
          rows={12}
          placeholder="보낼 내용을 입력하세요"
          value={compose.body}
          onChange={(event) => compose.setBody(event.target.value)}
          disabled={sending}
          required
          className="resize-y"
        />
      </div>

      <div className="space-y-2">
        <p className="text-muted-foreground text-xs">
          첨부파일 (선택, 최대 3개·합계 20MB) — 이미지, PDF/TXT/DOC/HWP, 엑셀/CSV, ZIP
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={imageInputRef} type="file" accept="image/*" multiple onChange={compose.handleFilePick} className="hidden" />
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.doc,.docx,.hwp,.hwpx,.xlsx,.xls,.csv,.zip"
            multiple
            onChange={compose.handleFilePick}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={sending || files.length >= MAX_ATTACHMENTS}
            onClick={() => imageInputRef.current?.click()}
          >
            <Paperclip className="size-3.5" />
            이미지 선택
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={sending || files.length >= MAX_ATTACHMENTS}
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText className="size-3.5" />
            파일 선택
          </Button>
        </div>
        {files.length > 0 && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="border-border bg-muted/50 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs"
              >
                <span className="max-w-44 truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => compose.removeFile(index)}
                  aria-label={`${file.name} 제거`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {compose.error && (
        <p role="alert" className="text-destructive text-sm">
          {compose.error}
        </p>
      )}
      {compose.sentMessage && (
        <p role="status" className="text-sm font-medium text-primary">
          {compose.sentMessage}
        </p>
      )}

      <div className="flex justify-end pt-1">
        <Button type="submit" disabled={!compose.canSubmit}>
          {sending ? "보내는 중..." : "보내기"}
        </Button>
      </div>
    </form>
  );
}
