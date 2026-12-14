"use client";

import { useState, type FormEvent } from "react";
import { FileUp, Upload } from "lucide-react";
import {
  FeatureProfileTable,
  type FeatureProfile,
} from "@/components/titanic/feature-table";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api";

// 백엔드 POST /features/profile 응답 구조. 키는 FeatureService.profile_file()와 일치해야 한다.
type CsvProfileResponse = {
  file_name: string;
  row_count: number;
  column_count: number;
  features: FeatureProfile[];
};

// 백엔드 POST /features/upload 응답 구조. 키는 FeatureService.save_file()와 일치해야 한다.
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
    Array.isArray(value.features)
  );
}

function errorDetail(value: unknown): string | null {
  if (typeof value === "object" && value !== null && "detail" in value) {
    return typeof value.detail === "string" ? value.detail : null;
  }
  return null;
}

export default function CsvUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<CsvProfileResponse | null>(null);
  const [uploadCount, setUploadCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  function selectFile(selectedFile: File) {
    setFile(selectedFile);
    setErrorMessage("");
    void saveFile(selectedFile);
  }

  // 파일을 놓거나 고르면 바로 백엔드 backend/feature/data 폴더에 저장한다.
  async function saveFile(selectedFile: File) {
    setSaving(true);
    setSavedMessage("");
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const response = await fetch(apiUrl("/features/upload"), {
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

    setLoading(true);
    setErrorMessage("");
    setProfile(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(apiUrl("/features/profile"), {
        method: "POST",
        body: formData,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !isCsvProfileResponse(data)) {
        setErrorMessage(errorDetail(data) ?? "파일을 분석하지 못했습니다.");
        return;
      }
      setProfile(data);
      setUploadCount((count) => count + 1);
    } catch {
      setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setLoading(false);
    }
  }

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
            </span>
          </p>
          <FeatureProfileTable
            key={uploadCount}
            features={profile.features}
          />
          <p className="text-muted-foreground text-xs">
            스케일은 자동 추정값입니다: 숫자형은 비율, 그 외는 명목으로 표시합니다.
          </p>
        </section>
      )}
    </div>
  );
}
