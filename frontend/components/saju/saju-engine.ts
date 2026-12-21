// 양력 생년월일시로 사주팔자를 계산하는 규칙 엔진.
// 절기 날짜는 해마다 하루쯤 달라질 수 있어 평균 날짜를 쓰고, 지역 시차 보정은 하지 않는다.

export const ELEMENTS = ["목", "화", "토", "금", "수"] as const;
export type Element = (typeof ELEMENTS)[number];

type Letter = { hanja: string; hangul: string; element: Element; yang: boolean };

const STEMS: Letter[] = [
  ["甲", "갑", "목"], ["乙", "을", "목"], ["丙", "병", "화"], ["丁", "정", "화"],
  ["戊", "무", "토"], ["己", "기", "토"], ["庚", "경", "금"], ["辛", "신", "금"],
  ["壬", "임", "수"], ["癸", "계", "수"],
].map(([hanja, hangul, element], index) => ({
  hanja, hangul, element: element as Element, yang: index % 2 === 0,
}));

const BRANCHES: Letter[] = [
  ["子", "자", "수"], ["丑", "축", "토"], ["寅", "인", "목"], ["卯", "묘", "목"],
  ["辰", "진", "토"], ["巳", "사", "화"], ["午", "오", "화"], ["未", "미", "토"],
  ["申", "신", "금"], ["酉", "유", "금"], ["戌", "술", "토"], ["亥", "해", "수"],
].map(([hanja, hangul, element], index) => ({
  hanja, hangul, element: element as Element, yang: index % 2 === 0,
}));

export const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

// 각 달이 시작되는 절기(월, 일)와 그 달의 지지. 소한(1월)부터 대설(12월)까지.
const MONTH_STARTS: { month: number; day: number; branch: number }[] = [
  { month: 1, day: 6, branch: 1 }, { month: 2, day: 4, branch: 2 },
  { month: 3, day: 6, branch: 3 }, { month: 4, day: 5, branch: 4 },
  { month: 5, day: 6, branch: 5 }, { month: 6, day: 6, branch: 6 },
  { month: 7, day: 7, branch: 7 }, { month: 8, day: 8, branch: 8 },
  { month: 9, day: 8, branch: 9 }, { month: 10, day: 8, branch: 10 },
  { month: 11, day: 7, branch: 11 }, { month: 12, day: 7, branch: 0 },
];

// 2000년 1월 1일은 60갑자의 55번째(0부터 세면 54)인 무오일이다.
const DAY_BASE = { time: Date.UTC(2000, 0, 1), index: 54 };
const DAY_MS = 24 * 60 * 60 * 1000;

export type Pillar = { label: string; stem: Letter; branch: Letter };

export type Saju = {
  pillars: Pillar[]; // 시주, 일주, 월주, 연주 순서
  dayMaster: Letter;
  counts: Record<Element, number>;
  animal: string;
};

export type BirthInput = {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number | null; // 0-23, 모르면 null
};

const mod = (value: number, size: number) => ((value % size) + size) % size;

function pillar(label: string, stem: number, branch: number): Pillar {
  return { label, stem: STEMS[mod(stem, 10)], branch: BRANCHES[mod(branch, 12)] };
}

export function calculateSaju({ year, month, day, hour }: BirthInput): Saju {
  // 연주: 입춘(2월 4일) 전에 태어나면 전 해로 본다.
  const beforeSpring = month < 2 || (month === 2 && day < 4);
  const sajuYear = beforeSpring ? year - 1 : year;
  const yearStem = mod(sajuYear - 4, 10);
  const yearBranch = mod(sajuYear - 4, 12);

  // 월주: 생일 이전에 시작된 마지막 절기의 달. 1월 6일 전이면 전 해 12월(자월)이다.
  const start = [...MONTH_STARTS]
    .reverse()
    .find((term) => month > term.month || (month === term.month && day >= term.day));
  const monthBranch = start?.branch ?? 0;
  // 인월의 천간은 연간으로 정한다(갑·기년 병인월부터 시작).
  const firstMonthStem = mod(yearStem, 5) * 2 + 2;
  const monthStem = firstMonthStem + mod(monthBranch - 2, 12);

  // 일주: 밤 11시(자시)부터는 다음 날로 본다.
  const nextDay = hour !== null && hour >= 23 ? 1 : 0;
  const days = Math.round((Date.UTC(year, month - 1, day) - DAY_BASE.time) / DAY_MS) + nextDay;
  const dayIndex = mod(DAY_BASE.index + days, 60);
  const dayStem = dayIndex % 10;

  const pillars = [
    pillar("일주", dayStem, dayIndex % 12),
    pillar("월주", monthStem, monthBranch),
    pillar("연주", yearStem, yearBranch),
  ];
  if (hour !== null) {
    // 시지는 23시부터 2시간씩, 자시의 천간은 일간으로 정한다.
    const hourBranch = mod(Math.floor((hour + 1) / 2), 12);
    pillars.unshift(pillar("시주", mod(dayStem, 5) * 2 + hourBranch, hourBranch));
  }

  const counts = Object.fromEntries(ELEMENTS.map((element) => [element, 0])) as Record<Element, number>;
  for (const { stem, branch } of pillars) {
    counts[stem.element] += 1;
    counts[branch.element] += 1;
  }

  return { pillars, dayMaster: STEMS[dayStem], counts, animal: ANIMALS[yearBranch] };
}

export function isValidDate({ year, month, day }: BirthInput): boolean {
  if (year < 1900 || year > 2100) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
