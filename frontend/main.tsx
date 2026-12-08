// 메인 TSX
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Chat from "./Chat";
import LoginPage from "./LoginForm";
import MailModal from "./MailModal";
import Navbar from "./Navbar";
import TitanicPage from "./TitanicPage";

type Page = "home" | "login" | "chat" | "titanic";
type Theme = "light" | "dark";

function App() {
  const [page, setPage] = useState<Page>("home");
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem("theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div
      className={
        page === "chat"
          ? "bg-background text-foreground flex h-svh flex-col"
          : "bg-background text-foreground flex min-h-svh flex-col"
      }
    >
      <Navbar
        theme={theme}
        onToggleTheme={() =>
          setTheme((previous) => (previous === "dark" ? "light" : "dark"))
        }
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

      {page === "titanic" && <TitanicPage />}

      {page === "home" && (
        <>
          <main className="flex flex-1 flex-col px-6 py-8">
            <div className="border-border mx-auto w-full max-w-5xl flex-1 border" />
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
