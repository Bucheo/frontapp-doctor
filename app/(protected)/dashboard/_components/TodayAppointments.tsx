"use client";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import DashboardCard from "./DashboardCard";
import DashboardList, { dashboardActionClass, dashboardPageSize } from "./DashboardList";
import { useEffect, useState } from "react";
import DoctorPagination from "@/components/doctor/DoctorPagination";
import { todayAppointmentsApi } from "@/api/doctor/doctor-appointment.api";
import { EmptyState } from "@/components/doctor/DoctorUI";
import { appointmentDate } from "@/lib/doctor-appointment";
import type { TodayAppointments as TodayDTO } from "@/types/doctor/doctor-appointment.type";
export default function TodayAppointments() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const key = `${page}:${revision}`;
  const [result, setResult] = useState<{
    key: string;
    data?: TodayDTO;
    error?: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    todayAppointmentsApi(controller.signal, page, dashboardPageSize)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data });
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: cause instanceof Error ? cause.message : "일정 조회 실패",
          });
      });
    return () => controller.abort();
  }, [key, page]);
  const current = result;
  const updating = current?.key !== key;
  return (
    <DashboardCard
      title="오늘의 방문 일정"
      count={current?.data?.total}
      action={
        <Link href="/patients" className={dashboardActionClass}>
          <CalendarPlus size={16} aria-hidden="true" />
          방문 일정 등록
        </Link>
      }
      footer={current?.data && (
        <DoctorPagination label="오늘 방문 일정 페이지" page={current.data.page} pageSize={current.data.page_size}
          total={current.data.total} onPageChange={setPage} disabled={updating} />
      )}
    >
      {!current ? (
        <p role="status" className="py-8 text-sm text-[#8297A2]">
          일정을 확인하고 있습니다.
        </p>
      ) : current.error ? (
        <p role="alert" className="text-sm text-red-700">
          {current.error}
          <button
            className="ml-2 underline"
            onClick={() => setRevision((v) => v + 1)}
          >
            다시 시도
          </button>
        </p>
      ) : current.data?.total === 0 ? (
        <EmptyState
          title="오늘 등록된 방문 일정이 없습니다"
          description="방문 일정 등록을 눌러 담당 산모를 선택하세요."
        />
      ) : (
        <DashboardList items={current.data?.items.map((row) => ({
          id: row.id,
          href: `/patients/${row.pregnancy_id}/appointments`,
          title: `${row.mother_name} · ${row.title}`,
          meta: appointmentDate(row.scheduled_at),
        })) ?? []} />
      )}
    </DashboardCard>
  );
}
