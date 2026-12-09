"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Gender = "여성" | "남성";
type CabinClass = "1등석" | "2등석" | "3등석";

// 화면 예시용 더미 예측(백엔드에 예측 API가 생기면 그쪽 호출로 대체한다).
function predictDummySurvival(
  gender: Gender,
  age: number,
  cabinClass: CabinClass
): "생존" | "사망" {
  let score = 0;
  if (gender === "여성") score += 2;
  if (cabinClass === "1등석") score += 2;
  else if (cabinClass === "2등석") score += 1;
  if (age < 15) score += 1;
  else if (age >= 60) score -= 1;

  return score >= 2 ? "생존" : "사망";
}

export default function SurvivalPredictor() {
  const [gender, setGender] = useState<Gender>("여성");
  const [age, setAge] = useState("25");
  const [cabinClass, setCabinClass] = useState<CabinClass>("1등석");
  const [prediction, setPrediction] = useState<"생존" | "사망">("생존");

  function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAge = Number(age) || 0;
    setPrediction(predictDummySurvival(gender, numericAge, cabinClass));
  }

  return (
    <>
      <form onSubmit={handlePredict} className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="titanic-gender">성별</Label>
          <Select
            value={gender}
            onValueChange={(value) => setGender(value as Gender)}
          >
            <SelectTrigger id="titanic-gender" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="여성">여성</SelectItem>
              <SelectItem value="남성">남성</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="titanic-age">나이</Label>
          <Input
            id="titanic-age"
            type="number"
            min={0}
            max={120}
            value={age}
            onChange={(event) => setAge(event.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="titanic-cabin">객실 등급</Label>
          <Select
            value={cabinClass}
            onValueChange={(value) => setCabinClass(value as CabinClass)}
          >
            <SelectTrigger id="titanic-cabin" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1등석">1등석</SelectItem>
              <SelectItem value="2등석">2등석</SelectItem>
              <SelectItem value="3등석">3등석</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          className="mt-1 h-10 w-full bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
        >
          생존 예측하기
        </Button>
      </form>

      <div className="border-border mt-4 rounded-xl border p-4 text-center">
        <p className="text-muted-foreground text-xs">예측 결과 예시</p>
        <p
          className={
            prediction === "생존"
              ? "mt-1 text-2xl font-bold text-emerald-500"
              : "mt-1 text-2xl font-bold text-rose-500"
          }
        >
          {prediction}
        </p>
      </div>
    </>
  );
}
