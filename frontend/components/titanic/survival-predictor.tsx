"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /predict 응답 구조. 키는 PredictResponse와 일치해야 한다.
type PredictResponse = {
  survived: boolean;
  survival_probability: number;
};

function isPredictResponse(value: unknown): value is PredictResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "survived" in value &&
    typeof value.survived === "boolean" &&
    "survival_probability" in value &&
    typeof value.survival_probability === "number"
  );
}

export default function SurvivalPredictor() {
  const [gender, setGender] = useState("female");
  const [age, setAge] = useState("25");
  const [pclass, setPclass] = useState("1");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setResult(null);
    try {
      const params = new URLSearchParams({ gender, age, pclass });
      const response = await fetch(apiUrl(`/predict?${params}`));
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isPredictResponse(data)) {
        setErrorMessage("생존 여부를 예측하지 못했습니다.");
        return;
      }
      setResult(data);
    } catch {
      setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handlePredict} className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="titanic-gender">성별</Label>
          <Select
            value={gender}
            onValueChange={(value) => {
              setGender(value);
              setResult(null);
            }}
          >
            <SelectTrigger id="titanic-gender" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="female">여성</SelectItem>
              <SelectItem value="male">남성</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="titanic-age">나이</Label>
          <Input
            id="titanic-age"
            type="number"
            min={0}
            max={120}
            step="any"
            value={age}
            onChange={(event) => {
              setAge(event.target.value);
              setResult(null);
            }}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="titanic-cabin">객실 등급</Label>
          <Select
            value={pclass}
            onValueChange={(value) => {
              setPclass(value);
              setResult(null);
            }}
          >
            <SelectTrigger id="titanic-cabin" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1등석</SelectItem>
              <SelectItem value="2">2등석</SelectItem>
              <SelectItem value="3">3등석</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="mt-1 h-10 w-full bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
        >
          {loading ? "예측 중…" : "생존 예측하기"}
        </Button>
      </form>

      <div
        className="border-border mt-4 rounded-xl border p-4 text-center"
        aria-live="polite"
      >
        {errorMessage ? (
          <p className="text-destructive text-sm">{errorMessage}</p>
        ) : result ? (
          <>
            <p className="text-muted-foreground text-xs">예측 결과</p>
            <p
              className={`mt-1 text-2xl font-bold ${result.survived ? "text-emerald-500" : "text-rose-500"}`}
            >
              {result.survived ? "생존" : "사망"}
            </p>
            <p className="text-muted-foreground mt-1 text-sm tabular-nums">
              생존 확률 {result.survival_probability}%
            </p>
          </>
        ) : (
          <p className="text-muted-foreground text-sm">
            값을 입력하고 생존 예측하기를 눌러 주세요.
          </p>
        )}
      </div>
    </>
  );
}
