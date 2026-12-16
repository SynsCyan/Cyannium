import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import shipIcon from "@/assets/ship-icon.png";
import titanicHero from "@/assets/titanic-hero.jpg";
import FeatureTable from "@/components/titanic/feature-table";
import ModelMetrics from "@/components/titanic/model-metrics";
import SubFeatureTables from "@/components/titanic/sub-feature-tables";
import SummaryStats from "@/components/titanic/summary-stats";
import SurvivalPredictor from "@/components/titanic/survival-predictor";
import TableOfContents from "@/components/titanic/table-of-contents";
import TestPrediction from "@/components/titanic/test-prediction";

export const metadata: Metadata = {
  title: "타이타닉 | CyanNium",
};

// 화면의 섹션 순서이자 목차 순서. 번호는 순서대로 붙는다.
const SECTIONS: {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
}[] = [
  { id: "explore", title: "데이터 탐색", content: <SummaryStats /> },
  {
    id: "diagnosis",
    title: "데이터 진단 및 전처리",
    description:
      "검색 조건과 관계없이 train.csv 전체로 계산합니다. 수치형 피처는 결측을 뺀 값 중 Q1 − 1.5 × IQR 미만이거나 Q3 + 1.5 × IQR을 넘으면 이상치 후보로 셉니다. IQR은 3사분위수와 1사분위수의 차이입니다.",
    content: <FeatureTable />,
  },
  {
    id: "sub-features",
    title: "서브 피처",
    description: "원본 컬럼에서 새로 만든 피처별 인원과 생존율입니다.",
    content: <SubFeatureTables />,
  },
  {
    id: "models",
    title: "알고리즘 성능 비교",
    description: "5-fold 교차 검증 평균 정확도입니다.",
    content: <ModelMetrics />,
  },
  {
    id: "my-survival",
    title: "나의 생존 가능성 예측",
    description: "내가 타이타닉에 탑승했다면?",
    content: <SurvivalPredictor />,
  },
  {
    id: "test-prediction",
    title: "테스트 데이터 생존 예측",
    description:
      "선택한 알고리즘으로 학습해 test.csv 승객의 생존 여부를 예측합니다.",
    content: <TestPrediction />,
  },
];

export default function TitanicPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <div className="border-border overflow-hidden rounded-2xl border shadow-sm">
        <Image
          src={titanicHero}
          alt="타이타닉 일러스트"
          priority
          className="block h-auto w-full object-cover"
        />
      </div>

      <div className="flex justify-end">
        <TableOfContents
          sections={SECTIONS.map(({ id, title }) => ({ id, title }))}
        />
      </div>

      <div className="border-border bg-card text-card-foreground rounded-2xl border px-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Image
              src={shipIcon}
              alt=""
              className="size-14 shrink-0 object-contain dark:invert"
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                타이타닉 생존자 예측
              </h1>
              <p className="text-muted-foreground mt-0.5 text-sm">
                Titanic · Machine Learning Project
              </p>
            </div>
          </div>
          <span className="bg-muted shrink-0 rounded-full px-3 py-1 text-xs font-medium">
            실습 프로젝트 01
          </span>
        </div>

        {SECTIONS.map(({ id, title, description, content }, index) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            className="border-border mt-6 scroll-mt-4 border-t pt-6"
          >
            <h2
              id={`${id}-title`}
              className="text-xl font-bold tracking-tight"
            >
              {String(index + 1).padStart(2, "0")} {title}
            </h2>
            {description && (
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {description}
              </p>
            )}
            <div className="mt-4">{content}</div>
          </section>
        ))}
      </div>
    </main>
  );
}
