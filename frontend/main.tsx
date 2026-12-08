// 메인 TSX
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Chat from "./Chat";
import LoginPage from "./LoginForm";
import MailModal from "./MailModal";
import Navbar from "./Navbar";

type Page = "home" | "login" | "chat" | "titanic";

function App() {
  const [page, setPage] = useState<Page>("home");
  const [mailModalOpen, setMailModalOpen] = useState(false);

  return (
    <div
      className={
        page === "chat"
          ? "bg-background text-foreground flex h-svh flex-col"
          : "bg-background text-foreground flex min-h-svh flex-col"
      }
    >
      <Navbar
        onHome={() => setPage("home")}
        onTitanic={() => setPage("titanic")}
        onLogin={() => setPage("login")}
        onOpenMail={() => setMailModalOpen(true)}
      />

      {page === "login" && <LoginPage onLoginSuccess={() => setPage("chat")} />}

      {page === "chat" && (
        <main className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col px-3 pb-2 font-sans">
          <h1 className="py-2 text-2xl font-bold">CyanNium</h1>
          <Chat />
        </main>
      )}

      {page === "titanic" && <main className="flex-1" />}

      {page === "home" && (
        <>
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
        </>
      )}

      <MailModal
        open={mailModalOpen}
        onClose={() => setMailModalOpen(false)}
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
