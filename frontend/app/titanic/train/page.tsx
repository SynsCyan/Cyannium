import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "학습 데이터 | CyanNium",
};

// train.csv 스키마. key는 백엔드 Passenger 모델의 속성명과 일치시킨다.
const TRAIN_COLUMNS = [
  { key: "passenger_id", label: "승객 번호" },
  { key: "survived", label: "생존 여부" },
  { key: "pclass", label: "객실 등급" },
  { key: "name", label: "이름" },
  { key: "gender", label: "성별" },
  { key: "age", label: "나이" },
  { key: "sib_sp", label: "형제·배우자 수" },
  { key: "parch", label: "부모·자녀 수" },
  { key: "ticket", label: "티켓 번호" },
  { key: "fare", label: "운임" },
  { key: "cabin", label: "객실 번호" },
  { key: "embarked", label: "탑승 항구" },
] as const;

export default function TitanicTrainPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-xl font-bold tracking-tight">학습 데이터 목록</h1>

      <div className="border-border overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              {TRAIN_COLUMNS.map(({ key, label }) => (
                <th
                  key={key}
                  scope="col"
                  className="text-muted-foreground px-3 py-2 text-left font-medium whitespace-nowrap"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody />
        </table>
      </div>
    </main>
  );
}
