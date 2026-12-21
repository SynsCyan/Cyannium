export type MailItem = {
  id: string;
  from: string;
  subject: string;
  body: string;
  received_at: string;
};

// 메일 저장소를 연결하기 전까지 쓰는 예시다. 연결하면 이 파일 대신 백엔드에서 받는다.
const TOPICS = [
  ["타이타닉 예측 결과 문의", "나이를 바꾸면 생존 확률이 왜 크게 달라지나요?"],
  ["서울 CCTV 배분 기준 문의", "정수계획법과 그리디의 결과가 같은 이유가 궁금합니다."],
  ["로그인 오류 문의", "구글 로그인 후 화면이 넘어가지 않습니다. 확인 부탁드립니다."],
  ["협업 제안", "함께 진행하고 싶은 프로젝트가 있어 연락드립니다."],
  ["자료 요청", "지도에 사용한 공공데이터의 출처를 알려 주실 수 있나요?"],
];
const COUNT = 235;
const LATEST = Date.UTC(2026, 11, 18, 3, 0);
const INTERVAL_MS = 5 * 60 * 60 * 1000;

export const SAMPLE_MAILS: MailItem[] = Array.from({ length: COUNT }, (_, index) => {
  const number = COUNT - index;
  const [subject, body] = TOPICS[index % TOPICS.length];
  return {
    id: `sample-${number}`,
    from: `user${number}@example.com`,
    subject: `${subject} #${number}`,
    body: `안녕하세요.\n\n${body}\n\n감사합니다.`,
    received_at: new Date(LATEST - index * INTERVAL_MS).toISOString(),
  };
});
