"use client";

import { useRef } from "react";
import { Field, inputClass } from "@/components/doctor/DoctorUI";
import { todayKST } from "@/lib/doctor";

const days = {
  exam: [[0, "오늘"], [-1, "어제"]],
  appointment: [[0, "오늘"], [1, "내일"], [7, "일주일 후"]],
} as const;

export function VisitDateField({
  name, label, kind, defaultValue, readOnly,
}: {
  name: string;
  label: string;
  kind: keyof typeof days;
  defaultValue?: string;
  readOnly?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const today = todayKST();

  return (
    <div>
      <Field label={label}>
        <input ref={input} name={name} type="date" required readOnly={readOnly}
          defaultValue={defaultValue} className={inputClass}
          min={kind === "appointment" && !readOnly ? today : undefined}
          max={kind === "exam" ? today : undefined} />
      </Field>
      {!readOnly && <div className="mt-2 flex flex-wrap gap-2">
        {days[kind].map(([offset, text]) => (
          <button key={offset} type="button"
            className="rounded-lg border border-[#DBE4E8] bg-white px-3 py-1.5 text-xs font-medium text-[#49616E] hover:bg-[#E7F2F1] disabled:opacity-50"
            onClick={() => {
              if (input.current) input.current.value = todayKST(new Date(Date.now() + offset * 86_400_000));
            }}>
            {text}
          </button>
        ))}
      </div>}
    </div>
  );
}

export function VisitTimeField({ defaultValue, readOnly }: { defaultValue?: string; readOnly?: boolean }) {
  return (
    <Field label="방문 시간 · 한국 시간 *" hint={readOnly ? undefined : "24시간제로 입력해 주세요. 예시 09:30, 14:30"}>
      <input name="scheduled_time" type="text" required readOnly={readOnly} defaultValue={defaultValue}
        placeholder="14:30" maxLength={5} pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
        className={inputClass} />
    </Field>
  );
}
