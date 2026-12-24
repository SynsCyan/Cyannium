export type PersonaFeature = {
  title: string;
  description: string;
  // 화면이 있으면 주소를 적는다. 없으면 "준비 중"으로 보이고 누를 수 없다.
  href?: string;
};

export const PERSONA_FEATURES: PersonaFeature[] = [
  { title: "사주팔자", description: "생년월일시 기반 운세 해석", href: "/saju" },
  { title: "성격 유형 검사", description: "설문 기반 성격 분류" },
  { title: "AI 타로", description: "카드 추첨 및 상징 해석" },
  { title: "AI 궁합", description: "두 사람의 유형과 관계 탐색" },
  { title: "꿈 해몽", description: "꿈의 내용을 자연어로 해석" },
  { title: "수비학", description: "생년월일 기반 숫자 계산" },
  { title: "별자리 운세", description: "생일 기반 서양 별자리 해석" },
  { title: "직업 유형 검사", description: "흥미와 관심사 기반 유형 탐색" },
  { title: "AI 성격 탐색", description: "질문과 답변을 통한 자기 탐색" },
];
