// 화면 표시용 한글 레이블. key는 백엔드 TitanicEntity의 속성명과 일치시킨다.
const FEATURE_LABELS: Record<string, string> = {
  passenger_id: "승객 번호",
  survived: "생존 여부",
  pclass: "객실 등급",
  name: "이름",
  gender: "성별",
  age: "나이",
  sib_sp: "형제·배우자 수",
  parch: "부모·자녀 수",
  ticket: "티켓 번호",
  fare: "운임",
  cabin: "객실 번호",
  embarked: "탑승 항구",
};

// 예: 승객 번호(PassengerId). 한글 레이블이 없으면 컬럼명만 쓴다.
export function featureLabel(feature: string, columnName: string): string {
  const label = FEATURE_LABELS[feature];
  return label ? `${label}(${columnName})` : columnName;
}
