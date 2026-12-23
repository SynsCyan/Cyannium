"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

const MIN_PASSWORD = 8;
const EXPIRED = "가입 링크가 만료되었거나 이미 사용되었습니다. 관리자에게 새 링크를 요청해 주세요.";

type Step = { kind: "checking" } | { kind: "failed"; message: string } | { kind: "password"; email: string };

export default function AuthInvite() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<Step>({ kind: "checking" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 링크의 일회성 토큰으로 로그인한다. 토큰은 한 번만 쓸 수 있다.
  useEffect(() => {
    let active = true;
    const tokenHash = params.get("token_hash");

    async function verify(): Promise<Step> {
      const supabase = getSupabase();
      if (!supabase) return { kind: "failed", message: "로그인이 아직 설정되지 않았습니다." };
      if (!tokenHash) return { kind: "failed", message: "가입 링크가 올바르지 않습니다." };
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "invite" });
      if (error || !data.session) {
        // 새로고침 등으로 이미 확인했다면 그 로그인을 이어서 쓴다.
        const { data: current } = await supabase.auth.getSession();
        const email = current.session?.user.email;
        return email ? { kind: "password", email } : { kind: "failed", message: EXPIRED };
      }
      return { kind: "password", email: data.session.user.email ?? "" };
    }

    verify()
      .catch((): Step => ({ kind: "failed", message: EXPIRED }))
      .then((next) => {
        if (active) setStep(next);
      });
    return () => {
      active = false;
    };
  }, [params]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (password.length < MIN_PASSWORD) {
      setError(`비밀번호는 ${MIN_PASSWORD}자 이상으로 정해 주세요.`);
      return;
    }
    if (password !== confirm) {
      setError("비밀번호가 서로 다릅니다.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;

    setError(null);
    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) {
      setError(
        updateError.message.toLowerCase().includes("weak")
          ? "비밀번호가 너무 쉽습니다. 다른 비밀번호를 정해 주세요."
          : "비밀번호를 저장하지 못했습니다. 다시 시도해 주세요."
      );
      return;
    }
    useAuthStore.getState().setLoggedIn(true);
    router.replace("/office");
  }

  if (step.kind === "checking") {
    return (
      <p role="status" className="text-sm">
        가입 링크를 확인하고 있습니다…
      </p>
    );
  }

  if (step.kind === "failed") {
    return (
      <>
        <p role="alert" className="text-destructive max-w-sm text-center text-sm">
          {step.message}
        </p>
        <Button asChild>
          <Link href="/login">로그인 화면으로</Link>
        </Button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      <FieldGroup>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-xl font-bold">CyanNium 가입하기</h1>
          <FieldDescription>
            {step.email} 계정의 비밀번호를 정하면 가입이 끝납니다. 다음부터는 이 이메일과 비밀번호로 로그인하고, 비밀번호는 메뉴의 내 계정에서 바꿀 수 있습니다.
          </FieldDescription>
        </div>
        <Field>
          <FieldLabel htmlFor="new-password">비밀번호</FieldLabel>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
            disabled={saving}
            required
          />
          <FieldDescription>{MIN_PASSWORD}자 이상</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm-password">비밀번호 확인</FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              setError(null);
            }}
            disabled={saving}
            required
          />
        </Field>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <Field>
          <Button type="submit" disabled={saving}>
            {saving ? "저장하는 중…" : "가입 완료"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
