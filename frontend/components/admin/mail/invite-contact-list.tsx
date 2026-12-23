"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/auth-fetch";
import { errorMessage, type Contact } from "./types";

type Props = {
  // 보내는 중인 이메일. 하나를 보내는 동안에는 다른 사람에게 보낼 수 없다.
  sendingEmail: string | null;
  sentEmails: ReadonlySet<string>;
  onSend: (email: string) => void;
};

// 가입 링크 창에서 여는 주소록. 사람마다 있는 발송 버튼을 누르면 바로 보낸다.
export default function InviteContactList({ sendingEmail, sentEmails, onSend }: Props) {
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    authFetch("/admin/mail/contacts")
      .then(async (response) => {
        if (!response.ok) throw new Error(await errorMessage(response, "주소록을 불러오지 못했습니다."));
        const body: { contacts: Contact[] } = await response.json();
        if (active) setContacts(body.contacts);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.");
      });
    return () => {
      active = false;
    };
  }, []);

  const shown = useMemo(() => {
    const word = query.trim().toLowerCase();
    return (contacts ?? []).filter((contact) =>
      [contact.name, contact.email, contact.team, contact.role].some((value) => value.toLowerCase().includes(word)),
    );
  }, [contacts, query]);

  if (error) {
    return (
      <p role="alert" className="text-destructive text-sm">
        {error}
      </p>
    );
  }
  if (!contacts) return <p className="text-muted-foreground text-sm">주소록을 불러오는 중…</p>;

  return (
    <div className="grid min-w-0 gap-2">
      <div className="relative">
        <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          aria-label="주소록 검색"
          placeholder="이름, 이메일, 팀으로 찾기"
          className="pl-8"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // 검색 중에 Enter를 눌러도 위에 적은 이메일로 발송되지 않게 한다.
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
      </div>
      {shown.length === 0 ? (
        <p className="text-muted-foreground py-4 text-center text-sm">
          {contacts.length === 0 ? "주소록이 비어 있습니다." : "찾는 사람이 없습니다."}
        </p>
      ) : (
        <ul aria-label="주소록" className="max-h-64 divide-y overflow-y-auto rounded-md border">
          {shown.map((contact) => {
            const sent = sentEmails.has(contact.email);
            return (
              <li key={contact.id} className="flex items-center gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {contact.name}
                    {contact.team && <span className="text-muted-foreground ml-2 text-xs font-normal">{contact.team}</span>}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">{contact.email}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`${contact.name}에게 가입 링크 ${sent ? "보냄" : "발송"}`}
                  disabled={sendingEmail !== null || sent}
                  onClick={() => onSend(contact.email)}
                >
                  {sent ? <Check aria-hidden="true" /> : <Send aria-hidden="true" />}
                  {sent ? "보냄" : sendingEmail === contact.email ? "발송 중…" : "발송"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
