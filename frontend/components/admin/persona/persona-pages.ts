export type PersonaPage = {
  id: string;
  name: string;
  description: string;
  href: string;
  // 아직 화면이 비어 있는 페이지는 "준비 중"으로 보여 준다.
  ready: boolean;
};

// 여기에 한 줄을 추가하면 페르소나 관리 화면에 카드가 늘어난다.
export const PERSONA_PAGES: PersonaPage[] = [
  {
    id: "saju",
    name: "사주",
    description: "생년월일과 시간을 받아 사주를 풀이해 주는 페르소나입니다.",
    href: "/saju",
    ready: true,
  },
];
