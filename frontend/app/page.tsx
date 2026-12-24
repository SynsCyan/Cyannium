import ProjectCard, { type Project } from "@/components/project-card";
import ContactCard from "@/components/home/contact-card";
import HeroCard from "@/components/home/hero-card";
import MascotCard from "@/components/home/mascot-card";
import OfficePreview from "@/components/home/office-preview";
import StackCard from "@/components/home/stack-card";
import Toast from "@/components/home/toast";

const PROJECTS: Project[] = [
  {
    href: "/titanic",
    category: "머신러닝",
    title: ["내가 1912년에 타이타닉에", "탑승했다면 살아남았을까?"],
    description:
      "타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.",
    tags: ["승객 데이터", "생존 예측", "모델 비교"],
  },
  {
    href: "/seoul",
    category: "데이터 분석",
    title: ["내가 서울시장이라면 CCTV", "1,000대를 어디에 배분할까?"],
    description:
      "서울시 자치구별 범죄 발생·검거 현황과 CCTV 수를 분석하고, Folium으로 지도에 시각화해 보세요.",
    tags: ["Python", "Folium", "공공데이터"],
  },
  {
    href: "/persona",
    category: "규칙 기반 AI",
    title: ["AI는 나에 대해", "얼마나 알 수 있을까?"],
    description:
      "사주팔자부터 성격 유형, 타로, 궁합까지 다양한 알고리즘과 생성형 AI를 결합해 나를 탐색해 보세요.",
    tags: ["Rule Engine", "Gemini API", "PWA"],
  },
];

export default function HomePage() {
  return (
    <>
      {/* 배경 도트 그리드 */}
      <div className="cy-dot-layer" aria-hidden="true" />

      <main id="home" className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-5 px-5 py-6">
        {/* 1줄: 프로젝트 3개 */}
        <div id="projects" className="grid scroll-mt-24 grid-cols-1 gap-5 md:grid-cols-3">
          {PROJECTS.map((project, i) => (
            <ProjectCard key={project.href} project={project} number={i + 1} highlight={i === 0} />
          ))}
        </div>

        {/* 2줄: 히어로(2칸) + 골댕이 상태(1칸) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <HeroCard />
          <MascotCard />
        </div>

        {/* 3줄: 오피스 미리보기(2칸) + 스택(1칸) */}
        <div id="office" className="grid scroll-mt-24 grid-cols-1 gap-5 lg:grid-cols-3">
          <OfficePreview />
          <StackCard />
        </div>

        {/* 4줄: 연락처 */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <ContactCard />
        </div>
      </main>

      <Toast />
    </>
  );
}
