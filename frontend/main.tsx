// 메인 TSX
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Home, Search, User } from "lucide-react";
import "./index.css";
import Chat from "./Chat";
import LoginPage from "./LoginForm";

type Page = "home" | "login" | "chat";

function App() {
  const [page, setPage] = useState<Page>("home");

  if (page === "login") {
    return (
      <LoginPage
        onLoginSuccess={() => setPage("chat")}
        onBack={() => setPage("home")}
      />
    );
  }

  if (page === "chat") {
    return (
      <main style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 16px)", maxWidth: 760, marginInline: "auto", paddingInline: 12, boxSizing: "border-box", fontFamily: "system-ui, sans-serif" }}>
        <h1>CyanNium</h1>
        <Chat />
      </main>
    );
  }

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <header className="border-border border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <button
            type="button"
            aria-label="홈"
            onClick={() => setPage("home")}
            className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
          >
            <Home className="size-5" strokeWidth={1.75} /> CyanNium
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="검색"
              className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
            >
              <Search className="size-5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label="로그인"
              onClick={() => setPage("login")}
              className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
            >
              <User className="size-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col px-6 py-8">
        <div className="border-border mx-auto w-full max-w-5xl flex-1 border p-6">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h4 style={{ margin: 0 }}>Quiz 01. 타이타닉호에 탄 승객은 총 몇 명인가요?</h4>

            <button
              type="button"
              style={{
                background: "transparent",
                border: "1px solid currentColor",
                color: "inherit",
                padding: "4px 8px",
                whiteSpace: "nowrap",
                cursor: "pointer",
              }}
            >
              정답 확인
            </button>
          </div>
        </div>
      </main>


      <footer className="border-border h-16 border-t" />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
