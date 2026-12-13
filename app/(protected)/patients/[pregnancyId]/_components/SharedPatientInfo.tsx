"use client";

import DoctorPagination, { lastPage } from "@/components/doctor/DoctorPagination";
import { useEffect, useState } from "react";
import { getSharedContextApi } from "@/api/doctor/doctor-sharing.api";
import { Badge, Card } from "@/components/doctor/DoctorUI";
import type { DoctorSharedContext } from "@/types/doctor/doctor-sharing.type";
import { doctorDate } from "@/lib/doctor";

const conditions: Record<string, string> = {
  VERY_GOOD: "매우 좋음",
  GOOD: "좋음",
  NORMAL: "보통",
  BAD: "나쁨",
  VERY_BAD: "매우 나쁨",
};
const symptoms: Record<string, string> = {
  MORNING_SICKNESS: "입덧",
  HEADACHE: "두통",
  ABDOMINAL_PAIN: "복통",
  BACK_PAIN: "허리 통증",
  EDEMA: "부종",
  FATIGUE: "피로감",
  DIZZINESS: "어지러움",
  HEARTBURN: "속쓰림",
  FETAL_MOVEMENT_CHANGE: "태동 변화",
  SLEEP_PROBLEM: "수면 문제",
  ETC: "기타",
};

export function usePatientContext(id: string) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const key = `${id}:${page}:${revision}`;
  const [result, setResult] = useState<{
    key: string;
    data?: DoctorSharedContext;
    error?: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    getSharedContextApi(id, page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data });
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            error:
              cause instanceof Error
                ? cause.message
                : "산모 정보를 불러오지 못했습니다.",
          });
      });
    return () => controller.abort();
  }, [id, page, key]);
  const current = result?.key === key ? result : undefined;
  return {
    id,
    data: result?.key.startsWith(`${id}:`) ? result.data : undefined,
    error: current?.error,
    loading: !current,
    page,
    setPage,
    refresh: () => setRevision((v) => v + 1),
  };
}
type Context = ReturnType<typeof usePatientContext>;
function ContextFeedback({ context }: { context: Context }) {
  if (context.loading)
    return (
      <p role="status" className="py-5 text-sm text-[#8297A2]">
        정보를 확인하고 있습니다.
      </p>
    );
  return (
    <p role="alert" className="py-5 text-sm text-red-700">
      {context.error}{" "}
      <button onClick={context.refresh} className="underline">
        다시 시도
      </button>
    </p>
  );
}
export function PatientSymptoms({ context }: { context: Context }) {
  const records = context.data?.symptoms;
  return (
    <Card
      title="산모 증상 기록" stablePageKey={context.id}
      action={<Badge tone="neutral">{records?.total ?? "—"}건</Badge>}
    footer={records?.total != null && (
      <DoctorPagination label="증상 기록 페이지" page={records.page} pageSize={records.page_size}
        total={records.total} onPageChange={context.setPage} disabled={context.loading} />
    )}
    >
      <p className="mb-5 text-xs text-[#8297A2]">
        산모가 기록한 컨디션과 증상·메모를 확인합니다.
      </p>
      {(context.loading && !records) || context.error ? (
        <ContextFeedback context={context} />
      ) : !records?.items.length ? (
        <p className="py-6 text-sm text-[#8297A2]">
          등록된 증상 기록이 없습니다.
        </p>
      ) : (
        <ul className="divide-y divide-[#E7EDF1]">
          {records.items.map((record) => (
            <li key={record.id} className="grid gap-2 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4">
              <div>
                <time dateTime={record.recorded_at} className="text-xs text-[#58727F]">
                  {doctorDate(record.recorded_at)}
                </time>
                <h3 className="mt-1 text-sm font-semibold text-[#294451]">
                  {conditions[record.condition] ?? record.condition}
                </h3>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#294451]">
                  {record.symptom_types
                    .map((type) => symptoms[type] ?? type)
                    .join(" · ") || "증상 항목 미입력"}
                </p>
                {record.memo.length > 140 ? (
                  <details className="mt-1 text-sm leading-6 text-[#6F8793]">
                    <summary className="cursor-pointer font-medium text-[#168B86]">메모 전체 보기</summary>
                    <p className="mt-2 whitespace-pre-wrap break-words">{record.memo}</p>
                  </details>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#6F8793]">
                    {record.memo || "메모 미입력"}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

    </Card>
  );
}
function ContactRow({ name, phone }: { name: string; phone: string | null }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
      <p className="break-words text-sm font-semibold text-[#294451]">{name}</p>
      {phone ? (
        <a href={`tel:${phone}`} className="whitespace-nowrap text-sm text-[#168B86] hover:underline">
          {phone}
        </a>
      ) : (
        <p className="text-xs text-[#6F8793]">연락처 미등록</p>
      )}
    </div>
  );
}

export function PatientContacts({
  patient,
  context,
}: {
  patient: { name: string; phone: string };
  context: Context;
}) {
  const guardians = context.data?.guardian_contacts.items ?? [];
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const currentPage = Math.min(page, lastPage(guardians.length, pageSize));
  return (
    <Card
      title="연락처"
      stablePageKey={context.id}
      footer={!context.error && guardians.length > 0 && (
        <DoctorPagination label="보호자 연락처 페이지" page={currentPage} pageSize={pageSize}
          total={guardians.length} onPageChange={setPage} bordered={false} />
      )}
    >
      <div className="space-y-4">
        <section className="min-w-0 rounded-xl bg-[#F5F8FA] px-4 pt-3">
          <h3 className="text-xs font-medium text-[#58727F]">산모 연락처</h3>
          <ContactRow name={patient.name} phone={patient.phone} />
        </section>
        <section className="min-w-0 rounded-xl bg-[#F5F8FA] px-4 pt-3">
          <h3 className="text-xs font-medium text-[#58727F]">
            보호자 연락처{guardians.length > 0 && ` · ${guardians.length}명`}
          </h3>
          {(context.loading && !context.data) || context.error ? (
            <ContextFeedback context={context} />
          ) : guardians.length === 0 ? (
            <p className="py-3 text-sm text-[#6F8793]">연결된 보호자가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-[#E7EDF1]">
              {guardians.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((guardian) => (
                <li key={guardian.id}>
                  <ContactRow name={guardian.name} phone={guardian.phone} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Card>
  );
}
