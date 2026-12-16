import type { Metadata } from "next";
import ScoreTable from "@/components/titanic/score-table";
import TrainTable from "@/components/titanic/train-table";

export const metadata: Metadata = {
  title: "학습 데이터 | CyanNium",
};

export default function TitanicTrainPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-8">
      <section className="space-y-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            알고리즘 성능 순위
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            5-fold 교차 검증 평균 정확도입니다.
          </p>
        </div>
        <ScoreTable />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">학습 데이터 목록</h2>
        <TrainTable />
      </section>
    </main>
  );
}
