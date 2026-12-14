import type { Metadata } from "next";
import Image from "next/image";
import shipIcon from "@/assets/ship-icon.png";
import titanicHero from "@/assets/titanic-hero.jpg";
import FeatureTable from "@/components/titanic/feature-table";
import SubFeatureTables from "@/components/titanic/sub-feature-tables";
import SummaryStats from "@/components/titanic/summary-stats";
import SurvivalPredictor from "@/components/titanic/survival-predictor";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const metadata: Metadata = {
  title: "타이타닉 | CyanNium",
};

const PIPELINE_STEPS = [
  "1. 데이터 탐색",
  "2. 전처리",
  "3. 모델 학습",
  "4. 생존 예측",
];

const MODEL_METRICS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

export default function TitanicPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="border-border overflow-hidden rounded-2xl border shadow-sm">
        <Image
          src={titanicHero}
          alt="타이타닉 일러스트"
          priority
          className="block h-auto w-full object-cover"
        />
      </div>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="px-6">
          <div className="border-border flex items-start justify-between gap-4 border-b pb-5">
            <div className="flex items-start gap-3">
              <Image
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

          <SummaryStats />

          <section className="border-border mt-5 space-y-4 rounded-xl border p-5">
            <h2 className="text-base font-semibold">피처 엔지니어링</h2>
            <FeatureTable />
            <h3 className="pt-2 text-base font-semibold">서브 피처</h3>
            <SubFeatureTables />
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
                    <Progress
                      value={model.accuracy}
                      aria-label={`${model.name} 정확도`}
                      className="h-2 *:data-[slot=progress-indicator]:bg-teal-700 dark:*:data-[slot=progress-indicator]:bg-teal-600"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="border-border rounded-xl border p-5">
              <h2 className="text-base font-semibold">나의 생존 가능성 예측</h2>
              <p className="text-muted-foreground mt-1 text-xs">
                내가 타이타닉에 탑승했다면?
              </p>
              <SurvivalPredictor />
            </section>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
