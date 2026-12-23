"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import InviteDialog from "../mail/invite-dialog";
import MemberActionDialog from "./member-action-dialog";
import {
  ACTION_LABELS,
  RESULT_LABELS,
  formatDate,
  providerText,
  requestMembers,
  type Member,
  type MemberAction,
  type MemberLog,
} from "./types";

type Loaded = { members: Member[] | null; logs: MemberLog[] | null; error: string; logError: string };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "불러오지 못했습니다.";
}

async function load(): Promise<Loaded> {
  const [members, logs] = await Promise.allSettled([
    requestMembers<{ members: Member[] }>(""),
    requestMembers<{ logs: MemberLog[] }>("/logs"),
  ]);
  return {
    members: members.status === "fulfilled" ? members.value.members : null,
    error: members.status === "rejected" ? messageOf(members.reason) : "",
    logs: logs.status === "fulfilled" ? logs.value.logs : null,
    logError: logs.status === "rejected" ? messageOf(logs.reason) : "",
  };
}

function StatusChip({ member }: { member: Member }) {
  const [text, style] = member.banned
    ? ["정지됨", "bg-destructive/10 text-destructive"]
    : member.confirmed
      ? ["이용 중", "bg-mint-badge text-mint-ink"]
      : ["가입 대기", "bg-muted text-muted-foreground"];
  return <span className={`rounded-full px-2.5 py-1 text-sm font-semibold ${style}`}>{text}</span>;
}

function Table({ label, columns, children }: { label: string; columns: string[]; children: ReactNode }) {
  return (
    <div className="border-border overflow-x-auto rounded-2xl border" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-sm whitespace-nowrap [&_td]:px-3 [&_td]:py-2.5">
        <thead className="bg-muted">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-3 text-left font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// 가입한 회원을 보고 정지·해제·삭제한다. 권한과 규칙은 백엔드가 다시 확인한다.
export default function MemberManagement() {
  const [reloads, setReloads] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<{ member: Member; action: MemberAction } | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    load().then((next) => {
      if (active) setLoaded(next);
    });
    return () => {
      active = false;
    };
  }, [reloads]);

  const words = query.trim().toLowerCase();
  const members = loaded?.members ?? [];
  const visible = members.filter(({ email, name }) => `${email} ${name}`.toLowerCase().includes(words));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">회원 관리</h2>
        {loaded?.members && <span className="text-muted-foreground text-sm">전체 {members.length}명</span>}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <div className="relative">
            <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              aria-label="회원 검색"
              placeholder="이메일·이름 검색"
              className="w-52 pl-8"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <InviteDialog />
        </div>
      </div>

      {notice && (
        <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">
          {notice}
        </p>
      )}

      {!loaded ? (
        <p className="text-muted-foreground text-sm">불러오는 중…</p>
      ) : loaded.error ? (
        <p role="alert" className="text-destructive text-sm">
          {loaded.error}
        </p>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-sm">{words ? "검색한 회원이 없습니다." : "가입한 회원이 없습니다."}</p>
      ) : (
        <Table label="회원 목록" columns={["이메일", "이름", "상태", "가입 방법", "가입일", "마지막 로그인", "관리"]}>
          {visible.map((member) => (
            <tr key={member.id} className="border-border border-t">
              <td>{member.email || "-"}</td>
              <td>{member.name || "-"}</td>
              <td>
                <StatusChip member={member} />
              </td>
              <td>{providerText(member.providers)}</td>
              <td>{formatDate(member.created_at)}</td>
              <td>{formatDate(member.last_sign_in_at)}</td>
              <td>
                {member.is_admin ? (
                  <span className="text-muted-foreground">관리자</span>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      aria-label={`${member.email} ${member.banned ? "정지 해제" : "정지"}`}
                      onClick={() => setTarget({ member, action: member.banned ? "unban" : "ban" })}
                    >
                      {member.banned ? "정지 해제" : "정지"}
                    </Button>
                    <Button
                      variant="destructive"
                      aria-label={`${member.email} 삭제`}
                      onClick={() => setTarget({ member, action: "delete" })}
                    >
                      삭제
                    </Button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}

      {loaded && !loaded.error && (
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-semibold">최근 관리 기록</h3>
          {loaded.logError ? (
            <p role="alert" className="text-destructive text-sm break-keep">
              {loaded.logError}
            </p>
          ) : !loaded.logs?.length ? (
            <p className="text-muted-foreground text-sm">아직 기록이 없습니다.</p>
          ) : (
            <Table label="최근 관리 기록" columns={["시각", "관리자", "한 일", "대상", "결과"]}>
              {loaded.logs.map((log) => (
                <tr key={log.id} className="border-border border-t">
                  <td>{formatDate(log.created_at)}</td>
                  <td>{log.actor_email}</td>
                  <td>{ACTION_LABELS[log.action] ?? log.action}</td>
                  <td>{log.target_email}</td>
                  <td>{RESULT_LABELS[log.result] ?? log.result}</td>
                </tr>
              ))}
            </Table>
          )}
        </div>
      )}

      {target && (
        <MemberActionDialog
          key={`${target.member.id}-${target.action}`}
          member={target.member}
          action={target.action}
          onClose={() => setTarget(null)}
          onDone={(message) => {
            setTarget(null);
            setNotice(message);
            setReloads((count) => count + 1);
          }}
        />
      )}
    </section>
  );
}
