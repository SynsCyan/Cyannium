"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase";
import { useRequireLogin } from "@/lib/use-require-login";

const MIN_PASSWORD = 8;

type Account = { email: string; hasPassword: boolean };
type Result = { ok: boolean; message: string };

// 비밀번호는 브라우저에서 Supabase로 바로 보낸다. 우리 백엔드를 거치지 않고 어디에도 기록하지 않으며,
// Supabase는 해시로만 저장하므로 관리자도 비밀번호를 알 수 없다.
export default function AccountSettings() {
  const isLoggedIn = useRequireLogin();
  const [account, setAccount] = useState<Account | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    getSupabase()
      ?.auth.getUser()
      .then(({ data }) => {
        const user = data.user;
        if (!active || !user) return;
        const providers = (user.identities ?? []).map((identity) => identity.provider);
        // 가입 링크로 만든 계정은 비밀번호가 있다. 구글로만 로그인한 계정은 아직 없다.
        setAccount({ email: user.email ?? "", hasPassword: providers.includes("email") });
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  if (!isLoggedIn || !account) return null;

  function clearFields() {
    setCurrent("");
    setNext("");
    setConfirm("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !account) return;
    if (next.length < MIN_PASSWORD) {
      setResult({ ok: false, message: `새 비밀번호는 ${MIN_PASSWORD}자 이상으로 정해 주세요.` });
      return;
    }
    if (next !== confirm) {
      setResult({ ok: false, message: "새 비밀번호가 서로 다릅니다." });
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;

    setSaving(true);
    setResult(null);
    try {
      // 자리를 비운 사이 다른 사람이 바꾸지 못하도록, 지금 비밀번호를 먼저 확인한다.
      if (account.hasPassword) {
        const { error } = await supabase.auth.signInWithPassword({ email: account.email, password: current });
        if (error) {
          setResult({ ok: false, message: "지금 비밀번호가 맞지 않습니다." });
          return;
        }
      }
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) {
        const text = `${error.code ?? ""} ${error.message}`.toLowerCase();
        setResult({
          ok: false,
          message: text.includes("same")
            ? "지금 비밀번호와 다른 비밀번호를 정해 주세요."
            : text.includes("weak")
              ? "비밀번호가 너무 쉽습니다. 다른 비밀번호를 정해 주세요."
              : "비밀번호를 바꾸지 못했습니다. 잠시 후 다시 시도해 주세요.",
        });
        return;
      }
      // 다른 기기에 남아 있는 로그인은 끊는다. 이 기기는 그대로 로그인되어 있다.
      await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
      clearFields();
      setAccount({ ...account, hasPassword: true });
      setResult({ ok: true, message: "비밀번호를 바꿨습니다. 다른 기기에서는 다시 로그인해야 합니다." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight">내 계정</h1>
        <p className="text-muted-foreground text-sm">{account.email}</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border p-5">
        <FieldGroup>
          <div className="space-y-1">
            <h2 className="font-semibold">{account.hasPassword ? "비밀번호 바꾸기" : "비밀번호 정하기"}</h2>
            <FieldDescription>
              비밀번호는 암호화되어 저장되므로 관리자를 포함해 누구도 알 수 없습니다.
            </FieldDescription>
          </div>
          {account.hasPassword && (
            <Field>
              <FieldLabel htmlFor="current-password">지금 비밀번호</FieldLabel>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(event) => {
                  setCurrent(event.target.value);
                  setResult(null);
                }}
                disabled={saving}
                required
              />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="next-password">새 비밀번호</FieldLabel>
            <Input
              id="next-password"
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD}
              value={next}
              onChange={(event) => {
                setNext(event.target.value);
                setResult(null);
              }}
              disabled={saving}
              required
            />
            <FieldDescription>{MIN_PASSWORD}자 이상</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-next-password">새 비밀번호 확인</FieldLabel>
            <Input
              id="confirm-next-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value);
                setResult(null);
              }}
              disabled={saving}
              required
            />
          </Field>
          {result && (
            <p
              role={result.ok ? "status" : "alert"}
              className={result.ok ? "text-sm text-emerald-600 dark:text-emerald-400" : "text-destructive text-sm"}
            >
              {result.message}
            </p>
          )}
          <Field>
            <Button type="submit" disabled={saving}>
              {saving ? "바꾸는 중…" : account.hasPassword ? "비밀번호 바꾸기" : "비밀번호 정하기"}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </>
  );
}
