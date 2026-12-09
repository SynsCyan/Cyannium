import type { Metadata } from "next";
import Chat from "@/components/chat";

export const metadata: Metadata = {
  title: "채팅 | CyanNium",
};

export default function ChatPage() {
  return <Chat />;
}
