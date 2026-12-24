import type { Metadata } from "next";
import PersonaFeatureCard from "@/components/persona/persona-feature-card";
import { PERSONA_FEATURES } from "@/components/persona/persona-features";

export const metadata: Metadata = {
  title: "AI 자기 탐색 | CyanNium",
};

export default function PersonaPage() {
  return (
    <>
      {/* 배경 도트 그리드 */}
      <div className="cy-dot-layer" aria-hidden="true" />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        <h1 className="text-2xl font-bold tracking-tight break-keep">
          AI는 나에 대해 얼마나 알 수 있을까?
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed break-keep">
          사주팔자로 시작하는 AI 자기 탐색
        </p>

        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PERSONA_FEATURES.map((feature, i) => (
            <li key={feature.title}>
              <PersonaFeatureCard feature={feature} number={i + 1} />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
