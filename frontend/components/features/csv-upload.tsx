"use client";

import { useState, type FormEvent } from "react";
import { FileUp, Save, Upload } from "lucide-react";
import {
  FeatureProfileTable,
  type ColumnHandling,
  type FeatureProfile,
} from "@/components/titanic/feature-table";
import DataPreview from "@/components/features/data-preview";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { authFetch } from "@/lib/auth-fetch";
import { useRequireLogin } from "@/lib/use-require-login";

// 백엔드 POST /features/profile 응답 구조. 키는 FeatureInteractor.profile_file()와 일치해야 한다.
type CsvProfileResponse = {
  file_name: string;
  row_count: number;
  skipped_row_count: number;
  total_row_count: number;
  column_count: number;
  features: FeatureProfile[];
  // 앞부분 원본 값. 열 순서는 features와 같고 빈 칸은 null이다.
  preview_rows: (string | null)[][];
};

// 백엔드 POST /features/upload 응답 구조. 키는 FeatureInteractor.save_file()와 일치해야 한다.
type FileUploadResponse = {
  file_name: string;
  size_bytes: number;
};

function isFileUploadResponse(value: unknown): value is FileUploadResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "file_name" in value &&
    typeof value.file_name === "string"
  );
}

function isCsvProfileResponse(value: unknown): value is CsvProfileResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "file_name" in value &&
    "features" in value &&
    Array.isArray(value.features) &&
    "preview_rows" in value &&
    Array.isArray(value.preview_rows)
  );
}

function errorDetail(value: unknown): string | null {
  if (typeof value === "object" && value !== null && "detail" in value) {
    return typeof value.detail === "string" ? value.detail : null;
  }
  return null;
}

export default function CsvUpload() {
  const isLoggedIn = useRequireLogin();
  const [file, setFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<CsvProfileResponse | null>(null);
  // 분석한 뒤 다른 파일을 골라도, CSV 저장은 표에 보이는 파일을 변환한다.
  const [analyzedFile, setAnalyzedFile] = useState<File | null>(null);
  // 지금 보이는 분석 결과가 합계 행을 뺀 것인지 여부. CSV 저장에도 똑같이 적용한다.
  const [excludeTotals, setExcludeTotals] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [converting, setConverting] = useState(false);
  const [convertError, setConvertError] = useState("");
  const [convertedName, setConvertedName] = useState("");

  function selectFile(selectedFile: File) {
    setFile(selectedFile);
    setErrorMessage("");
    void saveFile(selectedFile);
  }

  // 파일을 놓거나 고르면 바로 백엔드 backend/launcher/feature/data 폴더에 저장한다.
  async function saveFile(selectedFile: File) {
    setSaving(true);
    setSavedMessage("");
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const response = await authFetch("/features/upload", {
        method: "POST",
        body: formData,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isFileUploadResponse(data)) {
        setErrorMessage(errorDetail(data) ?? "파일을 저장하지 못했습니다.");
        return;
      }
      setSavedMessage(`${data.file_name} 파일을 서버에 저장했습니다.`);
    } catch {
      setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    setProfile(null);
    if (await analyze(file, false)) setUploadCount((count) => count + 1);
  }

  // 분석에 성공하면 true를 돌려준다. 같은 파일을 다시 분석할 때는 고른 처리 방법을 유지한다.
  async function analyze(target: File, withoutTotals: boolean) {
    setLoading(true);
    setErrorMessage("");
    setConvertError("");
    setConvertedName("");
    try {
      const formData = new FormData();
      formData.append("file", target);
      formData.append("exclude_totals", String(withoutTotals));
      const response = await authFetch("/features/profile", {
        method: "POST",
        body: formData,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isCsvProfileResponse(data)) {
        setErrorMessage(errorDetail(data) ?? "파일을 분석하지 못했습니다.");
        return false;
      }
      setProfile(data);
      setAnalyzedFile(target);
      setExcludeTotals(withoutTotals);
      return true;
    } catch {
      setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  // 선택한 컬럼에 처리 방법을 적용하고 CSV로 변환해 백엔드 backend/launcher/feature/data 폴더에 저장한다.
  async function handleConvert(columns: ColumnHandling[]) {
    if (!analyzedFile) return;

    setConverting(true);
    setConvertError("");
    setConvertedName("");
    try {
      const formData = new FormData();
      formData.append("file", analyzedFile);
      formData.append("exclude_totals", String(excludeTotals));
      for (const { column, method } of columns) {
        formData.append("columns", column);
        formData.append("methods", method);
      }
      const response = await authFetch("/features/csv", {
        method: "POST",
        body: formData,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isFileUploadResponse(data)) {
        setConvertError(errorDetail(data) ?? "CSV로 저장하지 못했습니다.");
        return;
      }
      setConvertedName(data.file_name);
    } catch {
      setConvertError("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setConverting(false);
    }
  }

  if (!isLoggedIn) return null;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="border-border space-y-3 rounded-xl border p-5"
      >
        <p className="text-sm font-medium">CSV·엑셀 파일 업로드</p>
        {/* 파일을 끌어다 놓거나, 영역을 눌러 파일 선택 창을 연다. */}
        <label
          htmlFor="csv-file"
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            // 안쪽 글자·아이콘 위로 옮겨 갈 때는 드래그 상태를 유지한다.
            const nextTarget = event.relatedTarget;
            if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
            setDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const droppedFile = event.dataTransfer.files[0];
            if (droppedFile) selectFile(droppedFile);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:ring-[3px] focus-within:ring-ring/50 ${
            dragging
              ? "border-primary bg-muted"
              : "border-border hover:bg-muted/60"
          }`}
        >
          <FileUp className="text-muted-foreground size-8" strokeWidth={1.5} />
          {file ? (
            <span className="text-sm font-medium">{file.name}</span>
          ) : (
            <span className="text-sm">
              CSV·엑셀 파일을 여기로 끌어다 놓거나{" "}
              <span className="font-medium underline underline-offset-4">
                클릭해서 선택
              </span>
              하세요
            </span>
          )}
          <input
            id="csv-file"
            type="file"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="sr-only"
            onChange={(event) => {
              const selectedFile = event.target.files?.[0];
              if (selectedFile) selectFile(selectedFile);
            }}
          />
        </label>
        <div className="flex justify-end">
          <Button type="submit" disabled={!file || loading}>
            <Upload className="size-4" />
            {loading ? "분석 중…" : "분석하기"}
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          CSV·엑셀(.xlsx, .xls) 파일만, 10MB 이하로 올릴 수 있습니다. 올린
          파일은 서버에 저장되고, 엑셀은 첫 번째 시트만 분석합니다.
        </p>
        {saving && (
          <p className="text-muted-foreground text-sm">서버에 저장 중…</p>
        )}
        {savedMessage && !errorMessage && (
          <p className="text-sm">{savedMessage}</p>
        )}
        {errorMessage && (
          <p className="text-destructive text-sm">{errorMessage}</p>
        )}
      </form>

      {profile && (
        <section className="space-y-3">
          <p className="text-sm">
            <span className="font-semibold">{profile.file_name}</span>
            <span className="text-muted-foreground">
              {" "}
              · {profile.row_count}행 · {profile.column_count}열
              {profile.skipped_row_count > 0 &&
                ` · 표 밖의 제목·설명 ${profile.skipped_row_count}줄 제외`}
            </span>
          </p>
          {profile.total_row_count > 0 && (
            <Label className="font-normal">
              <Checkbox
                checked={excludeTotals}
                disabled={loading || !analyzedFile}
                onCheckedChange={(checked) => {
                  if (analyzedFile) void analyze(analyzedFile, checked === true);
                }}
              />
              계·합계 행 제외 ({profile.total_row_count}행)
            </Label>
          )}
          <DataPreview
            columns={profile.features.map(({ column_name }) => column_name)}
            rows={profile.preview_rows}
          />
          <h2 className="pt-3 text-base font-semibold">컬럼 분석</h2>
          <FeatureProfileTable
            key={uploadCount}
            features={profile.features}
            renderActions={(columns) => (
              <Button
                className="px-3"
                disabled={columns.length === 0 || converting}
                onClick={() => handleConvert(columns)}
              >
                <Save className="size-4" />
                {converting ? "변환 중…" : "CSV로 저장"}
              </Button>
            )}
          />
          {convertError && (
            <p className="text-destructive text-sm">{convertError}</p>
          )}
          {convertedName && (
            <p className="text-sm" aria-live="polite">
              backend/launcher/feature/data 폴더에 {convertedName} 파일로
              저장했습니다.
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            CSV에는 선택한 컬럼에 처리 방법을 적용한 값이 담깁니다. 구간화는
            사분위수로 나눈 1~4구간, 라벨 인코딩은 0부터 시작하는 번호, 이상치
            클리핑은 IQR 1.5배 경계값으로 바꿉니다.
          </p>
          <p className="text-muted-foreground text-xs">
            측정 척도는 자동 추정값입니다: 숫자형은 비율, 그 외는 명목으로 표시합니다. 이상치 후보는 숫자형 피처에만 IQR 1.5배 기준으로 셉니다.
          </p>
        </section>
      )}
    </div>
  );
}
