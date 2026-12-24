import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  simulating: boolean;
  // 실패하면 화면에 보여 줄 문구로 Error를 던진다.
  onOrder: (order: string) => Promise<void>;
};

// 지시는 PM만 받는다.
export default function OrderForm({ simulating, onOrder }: Props) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const order = text.trim();
    if (!order || sending) return;
    setSending(true);
    setError("");
    try {
      await onOrder(order);
      setText("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "지시를 보내지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
      <Input
        aria-label="PM에게 내릴 지시"
        placeholder={simulating ? "PM에게 지시하기 (시뮬레이션)" : "PM에게 지시하기"}
        autoComplete="off"
        maxLength={200}
        className="h-9 min-w-0 flex-1"
        value={text}
        onChange={(event) => setText(event.target.value)}
        readOnly={sending}
      />
      <Button type="submit" size="lg" disabled={sending || !text.trim()}>
        <Send aria-hidden="true" />
        지시
      </Button>
      {error && (
        <p role="alert" className="text-destructive w-full text-xs break-keep">
          {error}
        </p>
      )}
    </form>
  );
}
