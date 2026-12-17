import type { Metadata } from "next";
import { apiUrl } from "@/lib/api";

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
          오른쪽 위에서 항목을 고르면 지도가 바뀝니다. 밝을수록 높은 값이고, 구에
          마우스를 올리면 자세한 수치가 나옵니다. 범죄는 2021년, CCTV와 인구는
          2025년 자료입니다.
        </p>
      </div>

      {/* 좁은 화면에서는 지도가 작아지지 않도록 옆으로 밀어서 본다. */}
      <div className="border-border overflow-x-auto rounded-2xl border bg-white">
        <iframe
          src={apiUrl("/seoul/map")}
          title="서울시 자치구별 범죄·CCTV·인구 지도"
          className="block h-160 w-full min-w-200"
        />
      </div>
    </main>
  );
}
