"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Settings2 } from "lucide-react";
import { featureLabel } from "@/components/titanic/feature-labels";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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

// 저장할 컬럼과 그 컬럼에 고른 처리 방법
export type ColumnHandling = { column: string; method: string };

type FeatureProfilesResponse = {
  features: FeatureProfile[];
};

const SCALE_LABELS: Record<FeatureScale, string> = {
  nominal: "명목",
  ordinal: "서열",
  interval: "등간",
  ratio: "비율",
};

// 백엔드 TitanicService.FEATURE_COLUMNS를 만드는 데 쓰는 원본 컬럼
const RECOMMENDED_FEATURES = [
  "pclass",
  "name",
  "gender",
  "age",
  "fare",
  "embarked",
] as const;

// value는 백엔드 HandlingMethod와 일치해야 한다.
const HANDLING_METHODS = [
  { value: "keep", label: "유지" },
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
  "컬럼",
  "자료형",
  "측정 척도",
  "결측 건수·비율",
  "이상치 후보",
  "처리 방법",
];

// pandas 자료형 이름(int64, float64, str 등)을 한글로 바꾼다.
function dataTypeLabel(dataType: string): string {
  if (/^u?int/i.test(dataType)) return "정수";
  if (/^float/i.test(dataType)) return "실수";
  if (/^bool/i.test(dataType)) return "참·거짓";
  if (/^(object|str)/i.test(dataType)) return "문자";
  if (/^datetime/i.test(dataType)) return "날짜";
  return dataType;
}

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
  const [pclassScale, setPclassScale] = useState<FeatureScale>("ordinal");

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

  return (
    <div className="space-y-4">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
        <div className="text-sm">
          <p className="font-semibold">측정 척도 · 명–서–등–비 (NOIR)</p>
          <p className="text-muted-foreground mt-1">
            원본에는 등간척도가 없습니다. 객실 등급은 순서를 반영하거나 그룹만
            구분할 수 있습니다.
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="lg" className="px-3">
              <Settings2 aria-hidden="true" />
              측정 척도 설정
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end">
            <Label htmlFor="pclass-scale">객실 등급(Pclass)</Label>
            <Select
              value={pclassScale}
              onValueChange={(value) => setPclassScale(value as FeatureScale)}
            >
              <SelectTrigger id="pclass-scale" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ordinal">서열 · 순서 반영</SelectItem>
                <SelectItem value="nominal">명목 · 그룹만 구분</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">
              이 표의 표시에만 적용되고, 모델 학습에는 영향을 주지 않습니다.
            </p>
          </PopoverContent>
        </Popover>
      </div>

      <FeatureProfileTable
        features={features.map((profile) =>
          profile.feature === "pclass"
            ? { ...profile, scale: pclassScale }
            : profile,
        )}
        target="survived"
        recommended={RECOMMENDED_FEATURES}
      />
    </div>
  );
}

// 체크박스·처리 방법 선택 상태는 화면에만 둔다. 새 데이터로 초기화하려면 key를 바꿔 다시 마운트한다.
// target은 정답 컬럼이라 선택할 수 없고, recommended가 있으면 추천 선택 버튼을 보여 준다.
export function FeatureProfileTable({
  features,
  target,
  recommended,
  renderActions,
}: {
  features: FeatureProfile[];
  target?: string;
  recommended?: readonly string[];
  // 선택한 컬럼을 쓰는 버튼(예: CSV로 저장)을 도구 모음 끝에 넣는다.
  renderActions?: (selectedColumns: ColumnHandling[]) => ReactNode;
}) {
  const selectable = features
    .map(({ feature }) => feature)
    .filter((feature) => feature !== target);
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(
    () => new Set(selectable),
  );
  const [hideExcluded, setHideExcluded] = useState(false);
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

  const visibleFeatures = features.filter(
    ({ feature }) =>
      !hideExcluded || feature === target || selectedFeatures.has(feature),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          원본 {features.length}개 ·{" "}
          <strong className="text-foreground font-semibold">
            선택 피처 {selectedFeatures.size}개
          </strong>{" "}
          · 제외 {selectable.length - selectedFeatures.size}개
          {target && ` · 정답 ${features.length - selectable.length}개`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="px-3"
            onClick={() => setSelectedFeatures(new Set(selectable))}
          >
            전체 선택
          </Button>
          {recommended && (
            <Button
              variant="outline"
              className="px-3"
              onClick={() =>
                setSelectedFeatures(
                  new Set(
                    selectable.filter((feature) =>
                      recommended.includes(feature),
                    ),
                  ),
                )
              }
            >
              추천 선택
            </Button>
          )}
          <Label className="ml-2 font-normal">
            <Checkbox
              checked={hideExcluded}
              onCheckedChange={(checked) => setHideExcluded(checked === true)}
            />
            제외한 컬럼 숨기기
          </Label>
          {renderActions?.(
            features
              .filter(({ feature }) => selectedFeatures.has(feature))
              .map(({ feature, column_name }) => ({
                column: column_name,
                method: handlingMethods[feature] ?? "keep",
              })),
          )}
        </div>
      </div>

      <div className="border-border overflow-x-auto rounded-2xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-3 py-3 text-left font-semibold whitespace-nowrap"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleFeatures.map((profile) => {
              const isTarget = profile.feature === target;
              const isSelected = selectedFeatures.has(profile.feature);
              const label = featureLabel(profile.feature, profile.column_name);

              return (
                <tr
                  key={profile.feature}
                  className={`border-border border-t ${isSelected || isTarget ? "" : "text-muted-foreground"}`}
                >
                  <td className="px-3 py-3">
                    {isTarget ? (
                      <span className="text-muted-foreground text-xs whitespace-nowrap">
                        정답
                      </span>
                    ) : (
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          toggleFeature(profile.feature, checked === true)
                        }
                        aria-label={`${label} 사용`}
                      />
                    )}
                  </td>
                  <td className="px-3 py-3 font-medium whitespace-nowrap">
                    {label}
                  </td>
                  <td className="text-muted-foreground px-3 py-3 whitespace-nowrap">
                    {dataTypeLabel(profile.data_type)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {SCALE_LABELS[profile.scale] ?? profile.scale}
                    <span className="text-muted-foreground block text-xs">
                      {profile.scale === "nominal" ||
                      profile.scale === "ordinal"
                        ? "범주형"
                        : "수치형"}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {profile.missing_count}건 · {profile.missing_rate}%
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {profile.outlier_count === null
                      ? "—"
                      : `${profile.outlier_count}건`}
                  </td>
                  <td className="px-3 py-3">
                    {isTarget ? (
                      <span className="text-muted-foreground">예측 대상</span>
                    ) : (
                      <Select
                        value={handlingMethods[profile.feature] ?? "keep"}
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
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {HANDLING_METHODS.map(
                            ({ value, label: methodLabel }) => (
                              <SelectItem key={value} value={value}>
                                {methodLabel}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
