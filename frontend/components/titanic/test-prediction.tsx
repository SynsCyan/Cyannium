"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiUrl } from "@/lib/api";

// 백엔드 TitanicService.strategies의 name과 반드시 일치해야 한다.
const STRATEGIES = [
  "SVM",
  "XGBoost",
  "RandomForest",
  "LogisticRegression",
  "DecisionTree",
  "NaiveBayes",
];

// 백엔드 GET /titanic/submission 응답 구조. 키는 SubmissionResponse와 일치해야 한다.
type Submission = {
  strategy: string;
  rows: { PassengerId: number; Survived: number }[];
};

function isSubmission(value: unknown): value is Submission {
  return (
    typeof value === "object" &&
    value !== null &&
    "strategy" in value &&
    "rows" in value &&
    typeof value.strategy === "string" &&
    Array.isArray(value.rows)
  );
}

function downloadCsv({ strategy, rows }: Submission) {
  const lines = rows.map((row) => `${row.PassengerId},${row.Survived}`);
  const csv = ["PassengerId,Survived", ...lines, ""].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `submission_${strategy}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function TestPrediction() {
  const [strategy, setStrategy] = useState(STRATEGIES[0]);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSubmission(null);
    try {
      const response = await fetch(
        apiUrl(`/titanic/submission?strategy=${encodeURIComponent(strategy)}`),
      );
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isSubmission(data)) {
        setErrorMessage("예측 결과를 불러오지 못했습니다.");
        return;
      }
      setSubmission(data);
    } catch {
      setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setLoading(false);
    }
  }

  const survivorCount =
    submission?.rows.filter((row) => row.Survived === 1).length ?? 0;

  return (
    <>
      <form
        onSubmit={handlePredict}
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="grid flex-1 gap-1.5">
          <Label htmlFor="titanic-strategy">알고리즘</Label>
          <Select value={strategy} onValueChange={setStrategy}>
            <SelectTrigger id="titanic-strategy" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STRATEGIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
        >
          {loading ? "예측 중…" : "예측 실행"}
        </Button>
      </form>

      {errorMessage && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          {errorMessage}
        </p>
      )}

      {submission && (
        <div className="border-border mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <p className="text-sm tabular-nums">
            {submission.strategy} · 승객 {submission.rows.length}명 중{" "}
            <strong>생존 {survivorCount}명</strong>, 사망{" "}
            {submission.rows.length - survivorCount}명
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => downloadCsv(submission)}
          >
            CSV 다운로드
          </Button>
        </div>
      )}
    </>
  );
}
