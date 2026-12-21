import ProjectCard, { type Project } from "@/components/project-card";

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
    href: "/saju",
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
      <main className="bg-muted dark:bg-background flex flex-1 flex-col px-6 py-10">
        <div className="mx-auto grid w-full max-w-5xl gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.href} project={project} />
          ))}
        </div>
      </main>

      <footer className="border-border h-16 border-t" />
    </>
  );
}
