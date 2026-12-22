import { LayoutPanelTop } from "lucide-react";
import NLogo from "@/components/brand/n-logo";
import CopyEmailButton from "./copy-email-button";
import { CONTACT_EMAIL } from "./site-info";

export default function HeroCard() {
  return (
    <section className="cy-card relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 lg:col-span-2">
      {/* 오른쪽 아래 큰 N 워터마크 */}
      <NLogo className="pointer-events-none absolute right-6 -bottom-10 h-64 w-auto opacity-[0.06] select-none" />

      {/* 위쪽 빗금 띠 */}
      <div className="cy-slash border-border absolute inset-x-0 top-0 h-2 border-b" />

      <div className="relative z-10 pt-2">
        <div className="border-border bg-surface-subtle text-mint-ink mb-5 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium">
          <span className="relative flex size-2">
            <span className="cy-pulse bg-primary absolute inline-flex size-full rounded-full" />
            <span className="bg-primary relative inline-flex size-2 rounded-full" />
          </span>
          ONLINE · SYNS_CYAN / PERSONAL LAB
        </div>

        <h1 className="mb-3.5 text-2xl leading-snug font-bold tracking-tight break-keep sm:text-4xl">
          아이디어를 구조로 만드는
          <br />
          개인 개발 공간, <span className="text-primary">Cyannium</span>
        </h1>

        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed break-keep sm:text-[15px]">
          풀스택 웹 서비스, 머신러닝 파이프라인, 그리고 2D 플랫 멀티 에이전트
          가상 오피스를 직접 설계하고 실험합니다.
        </p>
      </div>

      <div className="relative z-10 mt-7 flex flex-wrap items-center gap-3">
        <a
          href="#office"
          className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors"
        >
          <LayoutPanelTop className="size-4" aria-hidden="true" />
          Cyannium Office 보기
        </a>
        <CopyEmailButton email={CONTACT_EMAIL} />
      </div>

      {/* 오른쪽 아래 빗금 장식 */}
      <div className="cy-slash border-border absolute right-0 bottom-0 h-3 w-44 rounded-tl-lg border-t border-l" />
    </section>
  );
}
