"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, FileUp, Mail, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/auth-fetch";
import { useRequireLogin } from "@/lib/use-require-login";
import { parseContactCsv } from "./contact-csv";
import { errorMessage, type Contact, type ContactInput } from "./types";

const EMPTY: ContactInput = { name: "", email: "", team: "", role: "" };
const FIELDS: { key: keyof ContactInput; label: string; placeholder: string; type?: string }[] = [
  { key: "name", label: "이름", placeholder: "홍길동" },
  { key: "email", label: "이메일", placeholder: "name@example.com", type: "email" },
  { key: "team", label: "팀", placeholder: "1팀" },
  { key: "role", label: "역할", placeholder: "타로" },
];

type Notice = { ok: boolean; message: string };
type Loaded = { key: number; contacts: Contact[] | null; error: string | null };

async function send(path: string, method: string, body?: unknown): Promise<Response> {
  const response = await authFetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await errorMessage(response, "주소록을 저장하지 못했습니다."));
  return response;
}

export default function AddressBook() {
  const isLoggedIn = useRequireLogin();
  // 바꿀 때마다 늘려 목록을 다시 불러온다.
  const [reloads, setReloads] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const [draft, setDraft] = useState<ContactInput>(EMPTY);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const loading = loaded?.key !== reloads;
  const contacts = useMemo(() => loaded?.contacts ?? [], [loaded]);

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    const key = reloads;
    authFetch("/admin/mail/contacts")
      .then(async (response) => {
        if (!response.ok) throw new Error(await errorMessage(response, "주소록을 불러오지 못했습니다."));
        const body: { contacts: Contact[] } = await response.json();
        if (active) setLoaded({ key, contacts: body.contacts, error: null });
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.";
        if (active) setLoaded({ key, contacts: null, error: message });
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn, reloads]);

  const teams = useMemo(
    () => [...new Set(contacts.map((contact) => contact.team).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ko")),
    [contacts]
  );
  const visible = useMemo(() => {
    const words = query.trim().toLowerCase();
    return contacts.filter(
      (contact) =>
        (!team || contact.team === team) &&
        (!words ||
          [contact.name, contact.email, contact.team, contact.role].some((value) => value.toLowerCase().includes(words)))
    );
  }, [contacts, query, team]);

  if (!isLoggedIn) return null;

  async function run(action: () => Promise<string>) {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      setNotice({ ok: true, message: await action() });
      setReloads((count) => count + 1);
    } catch (err) {
      setNotice({ ok: false, message: err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다." });
    } finally {
      setBusy(false);
    }
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      await send("/admin/mail/contacts", "POST", draft);
      const name = draft.name.trim();
      setDraft(EMPTY);
      return `${name} 님을 추가했습니다.`;
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const { id, ...input } = editing;
    run(async () => {
      await send(`/admin/mail/contacts/${id}`, "PUT", input);
      setEditing(null);
      return `${input.name.trim()} 님 정보를 바꿨습니다.`;
    });
  }

  function handleDelete(contact: Contact) {
    if (!window.confirm(`${contact.name}(${contact.email}) 님을 주소록에서 지울까요?`)) return;
    run(async () => {
      await send(`/admin/mail/contacts/${contact.id}`, "DELETE");
      if (editing?.id === contact.id) setEditing(null);
      return `${contact.name} 님을 지웠습니다.`;
    });
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    run(async () => {
      const rows = parseContactCsv(await file.text());
      const response = await send("/admin/mail/contacts/import", "POST", { contacts: rows });
      const result: { added: number; skipped: string[] } = await response.json();
      const skipped = result.skipped.length ? ` 이미 있는 이메일 ${result.skipped.length}개는 건너뛰었습니다.` : "";
      return `${result.added}명을 가져왔습니다.${skipped}`;
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold tracking-tight">주소록</h1>
        <span className="text-muted-foreground text-sm">{loaded?.contacts ? `${contacts.length}명` : ""}</span>
        <div className="flex items-center gap-2 sm:ml-auto">
          <Button variant="outline" disabled={busy} onClick={() => fileInput.current?.click()}>
            <FileUp aria-hidden="true" />
            CSV 가져오기
          </Button>
          <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={handleImport} />
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/mail">
              <ArrowLeft aria-hidden="true" />
              메일 관리로 돌아가기
            </Link>
          </Button>
        </div>
      </div>

      <form onSubmit={handleAdd} className="grid gap-2 rounded-2xl border p-4 sm:grid-cols-[1fr_1.4fr_0.7fr_0.9fr_auto]">
        {FIELDS.map(({ key, label, placeholder, type }) => (
          <Input
            key={key}
            aria-label={label}
            type={type ?? "text"}
            placeholder={`${label} (${placeholder})`}
            value={draft[key]}
            onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
            required={key === "name" || key === "email"}
            disabled={busy}
          />
        ))}
        <Button type="submit" disabled={busy}>
          <Plus aria-hidden="true" />
          추가
        </Button>
      </form>

      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className={notice.ok ? "text-sm text-emerald-600 dark:text-emerald-400" : "text-destructive text-sm"}
        >
          {notice.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            aria-label="주소록 검색"
            placeholder="이름, 이메일, 팀, 역할로 찾기"
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {["", ...teams].map((value) => (
            <Button
              key={value || "all"}
              size="sm"
              variant={team === value ? "default" : "outline"}
              aria-pressed={team === value}
              onClick={() => setTeam(value)}
            >
              {value || "전체"}
            </Button>
          ))}
        </div>
      </div>

      {loaded?.error && !loading ? (
        <p role="alert" className="border-destructive/40 text-destructive rounded-xl border px-4 py-6 text-sm">
          {loaded.error}
        </p>
      ) : !loaded ? (
        <p role="status" className="text-muted-foreground text-sm">
          주소록을 불러오고 있습니다…
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-left">
              <tr>
                <th className="px-4 py-2 font-medium">이름</th>
                <th className="px-4 py-2 font-medium">이메일</th>
                <th className="px-4 py-2 font-medium">팀</th>
                <th className="px-4 py-2 font-medium">역할</th>
                <th className="px-4 py-2">
                  <span className="sr-only">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted-foreground px-4 py-8 text-center">
                    {contacts.length ? "찾는 사람이 없습니다." : "주소록이 비어 있습니다. 위에서 추가하거나 CSV를 가져오세요."}
                  </td>
                </tr>
              )}
              {visible.map((contact) =>
                editing?.id === contact.id ? (
                  <tr key={contact.id} className="border-t">
                    <td colSpan={5} className="p-2">
                      <form onSubmit={handleSave} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_0.7fr_0.9fr_auto]">
                        {FIELDS.map(({ key, label, type }) => (
                          <Input
                            key={key}
                            aria-label={label}
                            type={type ?? "text"}
                            value={editing[key]}
                            onChange={(event) => setEditing({ ...editing, [key]: event.target.value })}
                            required={key === "name" || key === "email"}
                            disabled={busy}
                          />
                        ))}
                        <div className="flex gap-1">
                          <Button type="submit" size="icon" aria-label="저장" disabled={busy}>
                            <Check aria-hidden="true" />
                          </Button>
                          <Button type="button" size="icon" variant="ghost" aria-label="취소" onClick={() => setEditing(null)}>
                            <X aria-hidden="true" />
                          </Button>
                        </div>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={contact.id} className="hover:bg-muted/30 border-t">
                    <td className="px-4 py-2 font-medium">{contact.name}</td>
                    <td className="px-4 py-2">{contact.email}</td>
                    <td className="px-4 py-2">{contact.team}</td>
                    <td className="px-4 py-2">{contact.role}</td>
                    <td className="px-2 py-1">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" aria-label={`${contact.name}에게 메일 쓰기`} asChild>
                          <Link href={`/admin/mail?to=${encodeURIComponent(contact.email)}`}>
                            <Mail aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`${contact.name} 정보 바꾸기`}
                          disabled={busy}
                          onClick={() => setEditing(contact)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`${contact.name} 지우기`}
                          disabled={busy}
                          onClick={() => handleDelete(contact)}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
