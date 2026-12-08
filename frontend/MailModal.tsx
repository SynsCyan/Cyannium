import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, Copy, FileText, Mail, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const RECIPIENT_EMAIL = "synscyan@gmail.com";
const MAX_ATTACHMENTS = 3;

type MailModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function MailModal({ open, onClose }: MailModalProps) {
  const [replyEmail, setReplyEmail] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(RECIPIENT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("클립보드 복사에 실패했습니다. 주소를 직접 복사해 주세요.");
    }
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

  function removeFile(indexToRemove: number) {
    setFiles((previous) => previous.filter((_, index) => index !== indexToRemove));
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replyEmail.trim() || !content.trim() || sending) return;

    setError(null);
    setSentMessage(null);
    setSending(true);

    try {
      const formData = new FormData();
      formData.append("reply_email", replyEmail.trim());
      formData.append("content", content.trim());
      for (const file of files) {
        formData.append("files", file);
      }

      const response = await fetch("http://127.0.0.1:8080/send-mail", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        throw new Error(data?.detail ?? "메일 전송에 실패했습니다.");
      }

      setSentMessage(data.message ?? "메일이 전송되었습니다.");
      setReplyEmail("");
      setContent("");
      setFiles([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다."
      );
    } finally {
      setSending(false);
    }
  }

  const canSubmit = replyEmail.trim().length > 0 && content.trim().length > 0 && !sending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mail-modal-title"
        className="bg-background text-foreground border-border relative w-full max-w-xl rounded-2xl border p-6 shadow-xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-md transition-colors"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3 pr-8">
          <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Mail className="size-5" />
          </div>
          <div>
            <h2 id="mail-modal-title" className="text-lg font-semibold">
              메일 보내기
            </h2>
            <p className="text-muted-foreground text-sm">
              아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
            </p>
          </div>
        </div>

        <div className="border-border bg-muted/30 mt-5 rounded-xl border p-4">
          <p className="text-muted-foreground text-xs">
            받는 사람 · 클릭하면 메일 주소가 복사됩니다
          </p>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="mt-1.5 inline-flex items-center gap-2 text-base font-semibold underline-offset-4 hover:underline"
          >
            <span>{RECIPIENT_EMAIL}</span>
            {copied ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <Check className="size-4" />
                복사됨
              </span>
            ) : (
              <Copy className="text-muted-foreground size-4" />
            )}
          </button>
          <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
            메일 주소를 복사해 본인 메일함에서 발송하셔도 됩니다. 아래 양식을 이용하면 CyanNium에게 바로 전송됩니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reply-email">회신받을 이메일</Label>
            <Input
              id="reply-email"
              type="email"
              placeholder="you@example.com"
              value={replyEmail}
              onChange={(event) => {
                setReplyEmail(event.target.value);
                setError(null);
                setSentMessage(null);
              }}
              disabled={sending}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mail-content">내용</Label>
            <textarea
              id="mail-content"
              rows={5}
              placeholder="전달할 내용을 입력하세요"
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setError(null);
                setSentMessage(null);
              }}
              disabled={sending}
              required
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-3 disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">
              첨부파일 (선택, 최대 3개) — 이미지 또는 PDF/TXT/DOC/HWP 첨부 가능
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilePick}
                className="hidden"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx,.hwp,.hwpx"
                multiple
                onChange={handleFilePick}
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
                      onClick={() => removeFile(index)}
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

          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          {sentMessage && (
            <p role="status" className="text-sm font-medium text-emerald-600">
              {sentMessage}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={!canSubmit}>
              {sending ? "전송 중..." : "보내기"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
