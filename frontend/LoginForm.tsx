import { Home } from "lucide-react";
import { LoginForm as ShadcnLoginForm } from "@/components/login-form";

type LoginPageProps = {
  onLoginSuccess: () => void;
  onBack?: () => void;
};

export default function LoginPage({ onLoginSuccess, onBack }: LoginPageProps) {
  async function handleLogin({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    let response: Response;
    try {
      response = await fetch("http://127.0.0.1:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      throw new Error("백엔드에 연결할 수 없습니다.");
    }

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      throw new Error(data?.detail ?? "로그인에 실패했습니다.");
    }

    onLoginSuccess();
  }

  return (
    <div className="bg-background relative flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="메인으로 돌아가기"
          className="text-foreground hover:bg-muted absolute top-4 left-6 inline-flex size-9 items-center justify-center rounded-md transition-colors"
        >
          <Home className="size-5" />
        </button>
      )}
      <div className="w-full max-w-sm">
        <ShadcnLoginForm onLogin={handleLogin} />
      </div>
    </div>
  );
}
