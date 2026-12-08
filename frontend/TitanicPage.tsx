import { useEffect, useState, type FormEvent } from "react";
import shipIcon from "./assets/ship-icon.png";
import titanicHero from "./assets/titanic-hero.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PIPELINE_STEPS = [
  "1. 데이터 탐색",
  "2. 전처리",
  "3. 모델 학습",
  "4. 생존 예측",
];

type SummaryStat = {
  label: string;
  value: string | number;
};

const INITIAL_SUMMARY_STATS: SummaryStat[] = [
  { label: "학습 데이터", value: 0 },
  { label: "테스트 데이터", value: 0 },
  { label: "학습 데이터 생존자", value: 0 },
  { label: "학습 데이터 생존율", value: 0 },
];

const MODEL_METRICS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

type Gender = "여성" | "남성";
type CabinClass = "1등석" | "2등석" | "3등석";

function predictDummySurvival(
  gender: Gender,
  age: number,
  cabinClass: CabinClass
): "생존" | "사망" {
  let score = 0;
  if (gender === "여성") score += 2;
  if (cabinClass === "1등석") score += 2;
  else if (cabinClass === "2등석") score += 1;
  if (age < 15) score += 1;
  else if (age >= 60) score -= 1;

  return score >= 2 ? "생존" : "사망";
}

export default function TitanicPage() {
  const [summaryStats, setSummaryStats] = useState<SummaryStat[]>(
    INITIAL_SUMMARY_STATS
  );
  const [gender, setGender] = useState<Gender>("여성");
  const [age, setAge] = useState("25");
  const [cabinClass, setCabinClass] = useState<CabinClass>("1등석");
  const [prediction, setPrediction] = useState<"생존" | "사망">("생존");

  useEffect(() => {
    let cancelled = false;

    async function fetchTitanicStats() {
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic");
        if (!response.ok) return;

        const data = await response.json().catch(() => null);
        if (!cancelled && Array.isArray(data?.summary_stats)) {
          setSummaryStats(data.summary_stats);
        }
      } catch {
        // 백엔드 미연결 시 기본값 유지
      }
    }

    fetchTitanicStats();
    return () => {
      cancelled = true;
    };
  }, []);

  function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAge = Number(age) || 0;
    setPrediction(predictDummySurvival(gender, numericAge, cabinClass));
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="border-border overflow-hidden rounded-2xl border shadow-sm">
        <img
          src={titanicHero}
          alt="타이타닉 일러스트"
          className="block h-auto w-full object-cover"
        />
      </div>

      <div className="border-border bg-card text-card-foreground rounded-2xl border p-6 shadow-sm">
        <div className="border-border flex items-start justify-between gap-4 border-b pb-5">
          <div className="flex items-start gap-3">
            <img
              src={shipIcon}
              alt="타이타닉 선박 아이콘"
              className="mt-0.5 size-8 shrink-0 object-contain dark:invert"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                타이타닉 생존자 예측
              </h1>
              <p className="text-muted-foreground mt-0.5 text-sm">
                Titanic · Machine Learning Project
              </p>
            </div>
          </div>
          <span className="border-border bg-muted/60 text-muted-foreground shrink-0 rounded-full border px-3 py-1 text-xs font-medium">
            실습 프로젝트 01
          </span>
        </div>

        <nav
          aria-label="실습 단계"
          className="text-muted-foreground mt-5 grid grid-cols-2 gap-2 text-sm font-medium sm:grid-cols-4"
        >
          {PIPELINE_STEPS.map((step) => (
            <div key={step} className="py-1">
              {step}
            </div>
          ))}
        </nav>

        <section
          aria-label="데이터 요약"
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {summaryStats.map((stat) => (
            <div
              key={stat.label}
              className="border-border flex flex-col justify-between rounded-xl border p-4"
            >
              <p className="text-muted-foreground text-xs leading-snug">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <section className="border-border rounded-xl border p-5">
            <h2 className="text-base font-semibold">알고리즘 성능 비교</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              정확도 · 예시 데이터
            </p>

            <div className="mt-5 space-y-4">
              {MODEL_METRICS.map((model) => (
                <div key={model.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span>{model.name}</span>
                    <span className="font-medium tabular-nums">
                      {model.accuracy}%
                    </span>
                  </div>
                  <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full bg-teal-700 transition-all dark:bg-teal-600"
                      style={{ width: `${model.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="border-border rounded-xl border p-5">
            <h2 className="text-base font-semibold">나의 생존 가능성 예측</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              내가 타이타닉에 탑승했다면?
            </p>

            <form onSubmit={handlePredict} className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="titanic-gender">성별</Label>
                <select
                  id="titanic-gender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value as Gender)}
                  className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-3"
                >
                  <option value="여성">여성</option>
                  <option value="남성">남성</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="titanic-age">나이</Label>
                <Input
                  id="titanic-age"
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="titanic-cabin">객실 등급</Label>
                <select
                  id="titanic-cabin"
                  value={cabinClass}
                  onChange={(event) =>
                    setCabinClass(event.target.value as CabinClass)
                  }
                  className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-3"
                >
                  <option value="1등석">1등석</option>
                  <option value="2등석">2등석</option>
                  <option value="3등석">3등석</option>
                </select>
              </div>

              <Button
                type="submit"
                className="mt-1 h-10 w-full bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
              >
                생존 예측하기
              </Button>
            </form>

            <div className="border-border mt-4 rounded-xl border p-4 text-center">
              <p className="text-muted-foreground text-xs">예측 결과 예시</p>
              <p
                className={
                  prediction === "생존"
                    ? "mt-1 text-2xl font-bold text-emerald-500"
                    : "mt-1 text-2xl font-bold text-rose-500"
                }
              >
                {prediction}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
