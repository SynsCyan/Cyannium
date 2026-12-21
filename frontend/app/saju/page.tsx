import type { Metadata } from "next";
import Image from "next/image";
import sajuIcon from "@/assets/saju-icon.png";
import SajuCalculator from "@/components/saju/saju-calculator";

export const metadata: Metadata = {
  title: "사주 | CyanNium",
};

// 사주팔자 다음에 붙일 페르소나 기능
const UPCOMING = [
  { title: "성격 유형", description: "사주의 오행 분포를 성격 유형 검사 결과와 비교합니다." },
  { title: "타로", description: "카드 세 장으로 과거, 현재, 미래를 풀이합니다." },
  { title: "궁합", description: "두 사람의 일간과 오행으로 서로 맞는 정도를 봅니다." },
];

export default function SajuPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <div className="border-border bg-card text-card-foreground rounded-2xl border px-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Image src={sajuIcon} alt="" className="size-14 shrink-0 object-contain dark:invert" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight break-keep">
                AI는 나에 대해 얼마나 알 수 있을까?
              </h1>
              <p className="text-muted-foreground mt-0.5 text-sm">Persona · Rule-based AI Project</p>
            </div>
          </div>
          <span className="bg-muted shrink-0 rounded-full px-3 py-1 text-xs font-medium">
            규칙 기반 AI
          </span>
        </div>
        <p className="text-muted-foreground mt-4 text-sm leading-relaxed break-keep">
          사주팔자부터 성격 유형, 타로, 궁합까지 다양한 알고리즘으로 나를 탐색해 보세요.
        </p>

        <section aria-labelledby="saju-title" className="border-border mt-6 border-t pt-6">
          <h2 id="saju-title" className="text-xl font-bold tracking-tight">
            01 사주팔자
          </h2>
          <p className="text-muted-foreground mt-2 mb-4 text-sm leading-relaxed break-keep">
            양력 생년월일과 태어난 시간으로 네 기둥(연·월·일·시)의 천간과 지지를 계산합니다.
            절기는 평균 날짜를 쓰므로 절기 당일 전후에 태어났다면 하루쯤 차이가 날 수 있습니다.
          </p>
          <SajuCalculator />
        </section>

        <section aria-labelledby="upcoming-title" className="border-border mt-6 border-t pt-6">
          <h2 id="upcoming-title" className="text-xl font-bold tracking-tight">
            02 준비 중인 기능
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {UPCOMING.map(({ title, description }) => (
              <li key={title} className="bg-muted rounded-xl p-4">
                <p className="flex items-center justify-between text-sm font-bold">
                  {title}
                  <span className="text-muted-foreground text-xs font-medium">준비 중</span>
                </p>
                <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed break-keep">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
