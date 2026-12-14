"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /titanic/features 응답 구조. 키는 TitanicService.extract_feature_profiles()와 일치해야 한다.
type FeatureScale = "nominal" | "ordinal" | "interval" | "ratio";

export type FeatureProfile = {
  feature: string;
  column_name: string;
  data_type: string;
  scale: FeatureScale;
  missing_count: number;
  missing_rate: number;
  outlier_count: number | null;
};

type FeatureProfilesResponse = {
  features: FeatureProfile[];
};

// 화면 표시용 한글 레이블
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

const SCALE_LABELS: Record<FeatureScale, string> = {
  nominal: "명목",
  ordinal: "서열",
  interval: "등간",
  ratio: "비율",
};

const HANDLING_METHODS = [
  { value: "keep", label: "그대로 사용" },
  { value: "drop", label: "제거" },
  { value: "fill_median", label: "중앙값으로 채우기" },
  { value: "fill_mode", label: "최빈값으로 채우기" },
  { value: "binning", label: "구간화" },
  { value: "label_encoding", label: "라벨 인코딩" },
  { value: "one_hot_encoding", label: "원-핫 인코딩" },
  { value: "extract_title", label: "타이틀 추출" },
  { value: "clip_outliers", label: "이상치 클리핑" },
] as const;

const COLUMNS = [
  "사용",
  "피처",
  "데이터 타입",
  "스케일",
  "결측치",
  "아웃라이어",
  "처리 방법",
];

function isFeatureProfilesResponse(
  value: unknown,
): value is FeatureProfilesResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "features" in value &&
    Array.isArray(value.features)
  );
}

export default function FeatureTable() {
  const [features, setFeatures] = useState<FeatureProfile[] | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchFeatures() {
      try {
        const response = await fetch(apiUrl("/titanic/features"));
        const data: unknown = await response.json().catch(() => null);
        if (cancelled) return;
        if (!response.ok || !isFeatureProfilesResponse(data)) {
          setErrorMessage("피처 정보를 불러오지 못했습니다.");
          return;
        }
        setFeatures(data.features);
      } catch {
        if (!cancelled) setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
      }
    }

    fetchFeatures();
    return () => {
      cancelled = true;
    };
  }, []);

  if (errorMessage) {
    return <p className="text-destructive text-sm">{errorMessage}</p>;
  }

  if (!features) {
    return <p className="text-muted-foreground text-sm">불러오는 중…</p>;
  }

  return <FeatureProfileTable features={features} />;
}

// 체크박스·처리 방법 선택 상태는 화면에만 둔다. 새 데이터로 초기화하려면 key를 바꿔 다시 마운트한다.
export function FeatureProfileTable({
  features,
}: {
  features: FeatureProfile[];
}) {
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(
    () => new Set(features.map(({ feature }) => feature)),
  );
  const [handlingMethods, setHandlingMethods] = useState<
    Record<string, string>
  >({});

  function toggleFeature(feature: string, checked: boolean) {
    setSelectedFeatures((previous) => {
      const next = new Set(previous);
      if (checked) next.add(feature);
      else next.delete(feature);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        사용할 피처 {selectedFeatures.size} / {features.length}개
      </p>

      <div className="border-border overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="text-muted-foreground px-3 py-2 text-left font-medium whitespace-nowrap"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((profile) => {
              const isSelected = selectedFeatures.has(profile.feature);
              const label = FEATURE_LABELS[profile.feature] ?? profile.feature;

              return (
                <tr
                  key={profile.feature}
                  className={`border-border border-t ${isSelected ? "" : "text-muted-foreground"}`}
                >
                  <td className="px-3 py-2">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        toggleFeature(profile.feature, checked === true)
                      }
                      aria-label={`${label} 사용`}
                    />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {label === profile.column_name
                      ? label
                      : `${label}(${profile.column_name})`}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {profile.data_type}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {SCALE_LABELS[profile.scale] ?? profile.scale}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap tabular-nums">
                    {profile.missing_count}개 ({profile.missing_rate}%)
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap tabular-nums">
                    {profile.outlier_count === null
                      ? "-"
                      : `${profile.outlier_count}개`}
                  </td>
                  <td className="px-3 py-2">
                    <Select
                      value={handlingMethods[profile.feature] ?? ""}
                      onValueChange={(value) =>
                        setHandlingMethods((previous) => ({
                          ...previous,
                          [profile.feature]: value,
                        }))
                      }
                      disabled={!isSelected}
                    >
                      <SelectTrigger
                        size="sm"
                        className="w-40"
                        aria-label={`${label} 처리 방법`}
                      >
                        <SelectValue placeholder="선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {HANDLING_METHODS.map(({ value, label: methodLabel }) => (
                          <SelectItem key={value} value={value}>
                            {methodLabel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-muted-foreground text-xs">
        아웃라이어는 숫자형(등간·비율) 피처에만 IQR 1.5배 기준으로 계산합니다.
      </p>
    </div>
  );
}
