"use client";
import { RefreshCw } from "lucide-react";
import DashboardCard from "./DashboardCard";
import DashboardList, { dashboardActionClass, dashboardPageSize } from "./DashboardList";
import { useEffect, useState } from "react";
import DoctorPagination from "@/components/doctor/DoctorPagination";
import { getRecentRecordsApi } from "@/api/doctor/doctor-record.api";
import { EmptyState } from "@/components/doctor/DoctorUI";
import { doctorDate } from "@/lib/doctor";

type Result = Awaited<ReturnType<typeof getRecentRecordsApi>>;
export default function RecentRecords() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const key = `${page}:${revision}`;
  const [result, setResult] = useState<{
    key: string;
    data?: Result;
    error?: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    getRecentRecordsApi(controller.signal, page, dashboardPageSize)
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
                : "검진 기록을 불러오지 못했습니다.",
          });
      });
    return () => controller.abort();
  }, [key, page]);
  const current = result;
  const updating = current?.key !== key;
  return (
    <DashboardCard
      title="최근 검진 기록"
      count={current?.data?.total}
      action={
        <button type="button" className={dashboardActionClass}
          onClick={() => { setPage(1); setRevision((v) => v + 1); }}>
          <RefreshCw size={16} aria-hidden="true" />
          새로고침
        </button>
      }
      footer={current?.data && (
        <DoctorPagination label="최근 검진 기록 페이지" page={current.data.page} pageSize={current.data.page_size}
          total={current.data.total} onPageChange={setPage} disabled={updating} />
      )}
    >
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
        <DashboardList items={current.data.items.map((record) => ({
          id: record.id,
          href: `/directory/${record.pregnancy_id}/records?recordId=${record.id}`,
          title: `${record.mother_name} · ${record.title}`,
          meta: `${doctorDate(record.visited_at)} · 임신 ID ${record.pregnancy_id}`,
        }))} />
      )}
    </DashboardCard>
  );
}
