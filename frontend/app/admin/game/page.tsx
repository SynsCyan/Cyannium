import type { Metadata } from "next";
import GameRoom from "@/components/admin/game/game-room";

export const metadata: Metadata = {
  title: "게임 개발실 | CyanNium",
};

export default function AdminGamePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <GameRoom />
    </main>
  );
}
