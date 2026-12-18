import type { Metadata } from "next";
import SeoulDashboard from "@/components/seoul/seoul-dashboard";

export const metadata: Metadata = {
  title: "서울 CCTV | CyanNium",
};

export default function SeoulPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight break-keep">
          내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed break-keep">
          서울 25개 자치구의 범죄, CCTV, 인구를 지도와 상관관계, 히트맵으로 살펴봅니다.
          범죄는 2021년, CCTV와 인구는 2025년 자료입니다.
        </p>
      </div>

      <SeoulDashboard />
    </main>
  );
}
