// 백엔드 /admin/mail 응답 구조. 키는 backend/spokes/admin/mail/.../schema/mail_schema.py와 일치해야 한다.

export type MailAttachment = {
  id: string;
  filename: string;
  content_type: string;
  size: number;
  // 상세에서만 채워지고 잠시 뒤 만료된다.
  download_url: string | null;
};

export type MailSummary = {
  id: string;
  sender: string;
  to: string[];
  subject: string;
  received_at: string;
  attachment_count: number;
};

export type InboxResponse = {
  mails: MailSummary[];
  next_cursor: string | null;
};

export type MailDetail = {
  id: string;
  sender: string;
  to: string[];
  cc: string[];
  reply_to: string[];
  subject: string;
  received_at: string;
  message_id: string;
  text: string | null;
  html: string | null;
  attachments: MailAttachment[];
};

// 답장할 때 쓰기 화면에 미리 채울 값
export type ReplyDraft = {
  to: string;
  subject: string;
  body: string;
  inReplyTo: string;
};

// 백엔드 오류 응답에서 화면에 보여 줄 문구를 꺼낸다.
export async function errorMessage(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  if (response.status === 403) return "관리자만 메일함을 볼 수 있습니다.";
  return typeof data?.detail === "string" ? data.detail : fallback;
}

const DATE_FORMAT = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
});

// Resend는 "2026-12-22 05:00:00.123+00" 형식으로 준다.
export function formatDate(value: string): string {
  const date = new Date(value.replace(" ", "T").replace(/\+00$/, "Z"));
  return Number.isNaN(date.getTime()) ? value : DATE_FORMAT.format(date);
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// "홍길동 <a@b.com>"에서 주소만 꺼낸다.
export function emailAddress(value: string): string {
  const match = value.match(/<([^>]+)>/);
  return (match ? match[1] : value).trim();
}

// 주소록 한 사람. 키는 backend/spokes/admin/mail/.../schema/contact_schema.py와 일치해야 한다.
export type Contact = {
  id: number;
  name: string;
  email: string;
  team: string;
  role: string;
};

export type ContactInput = Omit<Contact, "id">;
