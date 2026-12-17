"use client";

import { useEffect, useState, type ReactNode } from "react";
import { authFetch } from "@/lib/auth-fetch";
import { useRequireLogin } from "@/lib/use-require-login";

// 백엔드 /admin 응답 구조. 키는 backend/admin/model/admin_model.py와 일치해야 한다.
type MemberList = {
  total: number;
  members: {
    id: string;
    email: string;
    provider: string;
    created_at: string;
    last_sign_in_at: string | null;
  }[];
};

type ServerStatus = {
  supabase_ok: boolean;
  can_save_files: boolean;
  envs: { name: string; is_set: boolean }[];
};

type UploadedFile = { name: string; size_bytes: number; modified_at: string };

type Result<T> = { data: T | null; error: string };

function useAdminData<T>(path: string): Result<T> {
  const [result, setResult] = useState<Result<T>>({ data: null, error: "" });

  useEffect(() => {
    let active = true;

    async function load(): Promise<Result<T>> {
      const response = await authFetch(path);
      const body = await response.json().catch(() => null);
      if (response.ok && body !== null) return { data: body as T, error: "" };
      const detail = body?.detail;
      return {
        data: null,
        error: typeof detail === "string" ? detail : "불러오지 못했습니다.",
      };
    }

    load()
      .catch(() => ({ data: null, error: "백엔드 서버에 연결할 수 없습니다." }))
      .then((next) => {
        if (active) setResult(next);
      });
    return () => {
      active = false;
    };
  }, [path]);

  return result;
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString("ko-KR") : "-";
}

function Section<T>({
  title,
  result,
  children,
}: {
  title: string;
  result: Result<T>;
  children: (data: T) => ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {result.error ? (
        <p role="alert" className="text-destructive text-sm">
          {result.error}
        </p>
      ) : result.data === null ? (
        <p className="text-muted-foreground text-sm">불러오는 중…</p>
      ) : (
        children(result.data)
      )}
    </section>
  );
}

function DataTable({
  label,
  columns,
  rows,
}: {
  label: string;
  columns: string[];
  rows: { key: string; cells: string[] }[];
}) {
  return (
    <div
      className="border-border overflow-x-auto rounded-2xl border"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-3 py-3 text-left font-semibold whitespace-nowrap"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-border border-t">
              {row.cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  className="px-3 py-2.5 whitespace-nowrap tabular-nums"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard() {
  const status = useAdminData<ServerStatus>("/admin/status");
  const members = useAdminData<MemberList>("/admin/members");
  const files = useAdminData<UploadedFile[]>("/admin/files");

  return (
    <div className="space-y-10">
      <Section title="서버 상태" result={status}>
        {(data) => (
          <DataTable
            label="서버 상태"
            columns={["항목", "상태"]}
            rows={[
              { key: "backend", cells: ["백엔드", "정상"] },
              {
                key: "supabase",
                cells: ["Supabase 연결", data.supabase_ok ? "정상" : "연결 안 됨"],
              },
              {
                key: "storage",
                cells: ["파일 저장", data.can_save_files ? "가능" : "이 서버에서는 불가"],
              },
              ...data.envs.map((env) => ({
                key: env.name,
                cells: [`환경변수 ${env.name}`, env.is_set ? "등록됨" : "없음"],
              })),
            ]}
          />
        )}
      </Section>

      <Section title="회원 목록" result={members}>
        {(data) => (
          <>
            <p className="text-muted-foreground text-sm">
              전체 {data.total}명
              {data.total > data.members.length &&
                ` 중 ${data.members.length}명만 표시합니다.`}
            </p>
            <DataTable
              label="회원 목록"
              columns={["이메일", "가입 방법", "가입일", "마지막 로그인"]}
              rows={data.members.map((member) => ({
                key: member.id,
                cells: [
                  member.email || "-",
                  member.provider || "-",
                  formatDate(member.created_at),
                  formatDate(member.last_sign_in_at),
                ],
              }))}
            />
          </>
        )}
      </Section>

      <Section title="업로드 파일" result={files}>
        {(data) =>
          data.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              저장된 파일이 없습니다.
            </p>
          ) : (
            <DataTable
              label="업로드 파일"
              columns={["파일 이름", "크기", "저장한 시각"]}
              rows={data.map((file) => ({
                key: file.name,
                cells: [
                  file.name,
                  `${(file.size_bytes / 1024).toFixed(1)} KB`,
                  formatDate(file.modified_at),
                ],
              }))}
            />
          )
        }
      </Section>
    </div>
  );
}

export default function AdminDashboard() {
  return useRequireLogin() ? <Dashboard /> : null;
}
