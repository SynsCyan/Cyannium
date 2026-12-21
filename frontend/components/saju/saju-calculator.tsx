"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ELEMENTS, calculateSaju, isValidDate, type Saju } from "./saju-engine";
import { DAY_MASTER_READINGS, ELEMENT_INFO, LACKING_ADVICE } from "./saju-readings";

function PillarCard({ pillar }: { pillar: Saju["pillars"][number] }) {
  return (
    <div className="border-border flex flex-col items-center gap-1.5 rounded-xl border p-3">
      <p className="text-muted-foreground text-xs font-semibold">{pillar.label}</p>
      {[pillar.stem, pillar.branch].map((letter, index) => (
        <div
          key={index}
          className="flex size-14 flex-col items-center justify-center rounded-lg text-white"
          style={{ background: ELEMENT_INFO[letter.element].color }}
        >
          <span className="text-2xl leading-none font-bold">{letter.hanja}</span>
          <span className="mt-0.5 text-[11px] font-medium">
            {letter.hangul} · {letter.element}
          </span>
        </div>
      ))}
    </div>
  );
}

function SajuResult({ saju }: { saju: Saju }) {
  const reading = DAY_MASTER_READINGS[saju.dayMaster.hangul];
  const total = ELEMENTS.reduce((sum, element) => sum + saju.counts[element], 0);
  const lacking = ELEMENTS.filter((element) => saju.counts[element] === 0);
  const strongest = Math.max(...ELEMENTS.map((element) => saju.counts[element]));

  return (
    <div className="mt-6 space-y-6">
      <div>
        <h3 className="text-base font-bold">나의 사주팔자</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          {saju.animal}띠 · 오른쪽부터 연·월·일·시 순서로 읽습니다.
        </p>
        <div className={`mt-3 grid gap-2 ${saju.pillars.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
          {saju.pillars.map((pillar) => (
            <PillarCard key={pillar.label} pillar={pillar} />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-base font-bold">오행 분포</h3>
        <ul className="mt-3 space-y-2">
          {ELEMENTS.map((element) => {
            const count = saju.counts[element];
            const { hanja, color, keyword } = ELEMENT_INFO[element];
            return (
              <li key={element} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3 text-sm">
                <span className="font-semibold">
                  {element}({hanja})
                  <span className="text-muted-foreground block text-xs font-normal">{keyword}</span>
                </span>
                <span className="bg-muted h-3 overflow-hidden rounded-full">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${(count / total) * 100}%`, background: color }}
                  />
                </span>
                <span className="text-right font-semibold tabular-nums">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bg-muted space-y-3 rounded-xl p-4 text-sm leading-relaxed break-keep">
        <p>
          <span className="font-bold">
            일간 {saju.dayMaster.hangul}({saju.dayMaster.hanja}) · {reading.image}
          </span>
          <br />
          {reading.text}
        </p>
        <p>
          가장 강한 기운은{" "}
          <span className="font-semibold">
            {ELEMENTS.filter((element) => saju.counts[element] === strongest).join(", ")}
          </span>
          입니다.
        </p>
        {lacking.map((element) => (
          <p key={element}>
            <span className="font-semibold">{element}</span> 기운이 없습니다. {LACKING_ADVICE[element]}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function SajuCalculator() {
  const [birthDate, setBirthDate] = useState("1995-06-15");
  const [birthTime, setBirthTime] = useState("09:30");
  const [unknownTime, setUnknownTime] = useState(false);
  const [saju, setSaju] = useState<Saju | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const [year, month, day] = birthDate.split("-").map(Number);
    const hour = unknownTime || !birthTime ? null : Number(birthTime.split(":")[0]);
    const input = { year, month, day, hour };
    if (!isValidDate(input)) {
      setSaju(null);
      setErrorMessage("1900년부터 2100년 사이의 올바른 날짜를 입력해 주세요.");
      return;
    }
    setErrorMessage("");
    setSaju(calculateSaju(input));
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="saju-date">생년월일 (양력)</Label>
          <Input
            id="saju-date"
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="saju-time">태어난 시간</Label>
            <Label className="text-muted-foreground text-xs font-normal">
              <Checkbox
                checked={unknownTime}
                onCheckedChange={(checked) => setUnknownTime(checked === true)}
              />
              모름
            </Label>
          </div>
          <Input
            id="saju-time"
            type="time"
            value={birthTime}
            disabled={unknownTime}
            onChange={(event) => setBirthTime(event.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="h-9 bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
        >
          사주 풀이하기
        </Button>
      </form>

      <div aria-live="polite">
        {errorMessage && <p className="text-destructive mt-4 text-sm">{errorMessage}</p>}
        {saju && <SajuResult saju={saju} />}
      </div>
    </>
  );
}
