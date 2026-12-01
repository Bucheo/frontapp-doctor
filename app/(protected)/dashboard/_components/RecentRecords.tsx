"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getRecentRecordsApi } from "@/api/doctor/doctor-record.api";
import { Button, Card, EmptyState } from "@/components/doctor/DoctorUI";
import { doctorDate } from "@/lib/doctor";

type Result = Awaited<ReturnType<typeof getRecentRecordsApi>>;
export default function RecentRecords() {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    revision: number;
    data?: Result;
    error?: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    getRecentRecordsApi(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ revision, data });
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResult({
            revision,
            error:
              cause instanceof Error
                ? cause.message
                : "검진 기록을 불러오지 못했습니다.",
          });
      });
    return () => controller.abort();
  }, [revision]);
  const current = result?.revision === revision ? result : undefined;
  return (
    <Card
      title="최근 검진 기록"
      action={
        <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
          새로고침
        </Button>
      }
    >
      <p className="mb-3 text-xs text-[#8297A2]">
        담당 산모에게 작성한 최근 검진 5건
      </p>
      {!current ? (
        <p role="status" className="py-8 text-sm text-[#8297A2]">
          검진 기록을 확인하고 있습니다.
        </p>
      ) : current.error ? (
        <p role="alert" className="py-5 text-sm text-red-700">
          {current.error}
        </p>
      ) : !current.data?.items.length ? (
        <EmptyState
          title="작성한 검진 기록이 없습니다"
          description="담당 산모의 검진을 저장하면 여기에 표시됩니다."
        />
      ) : (
        <ul className="divide-y divide-[#E7EDF1]">
          {current.data.items.map((record) => (
            <li key={record.id}>
              <Link
                href={`/directory/${record.pregnancy_id}/records?recordId=${record.id}`}
                className="block py-4"
              >
                <span className="text-sm font-semibold">
                  {record.mother_name} · {record.title}
                </span>
                <span className="mt-2 block text-xs text-[#8297A2]">
                  {doctorDate(record.visited_at)} · 임신 ID{" "}
                  {record.pregnancy_id}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
