import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  // SSE 연동 중에는 서버가 보낸 상태만 보여 주므로 쓸 수 없다.
  disabled: boolean;
  onOrder: (order: string) => void;
};

// 지시는 PM만 받는다.
export default function OrderForm({ disabled, onOrder }: Props) {
  const [text, setText] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const order = text.trim();
    if (!order || disabled) return;
    onOrder(order);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        aria-label="PM에게 내릴 지시"
        placeholder={disabled ? "SSE 연동 중에는 쓸 수 없습니다" : "PM에게 지시하기"}
        autoComplete="off"
        maxLength={200}
        className="h-9"
        value={text}
        onChange={(event) => setText(event.target.value)}
        disabled={disabled}
      />
      <Button type="submit" size="lg" disabled={disabled || !text.trim()}>
        <Send aria-hidden="true" />
        지시
      </Button>
    </form>
  );
}
