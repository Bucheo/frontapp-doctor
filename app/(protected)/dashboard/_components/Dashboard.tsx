"use client";

import Link from "next/link";
import { useState } from "react";
import DoctorPagination, { lastPage } from "@/components/doctor/DoctorPagination";
import DashboardCard from "./DashboardCard";
import TodayAppointments from "./TodayAppointments";
import RecentRecords from "./RecentRecords";
import { Link2, UsersRound } from "lucide-react";
import DashboardList, { dashboardActionClass, dashboardPageSize } from "./DashboardList";
import { doctorDate, weekLabel } from "@/lib/doctor";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import CareRequestActions from "@/components/doctor/CareRequestActions";
import useCareRequestDecision from "@/components/doctor/useCareRequestDecision";
import {
  EmptyState,
  PageHeader,
} from "@/components/doctor/DoctorUI";

export default function Dashboard() {
  const { state, requests, loading, refreshing, loadError } = useDoctor();
  const { busy, error, decide } = useCareRequestDecision();
  const requestActionsDisabled = refreshing || busy !== null;
  const active = state.patients.filter(
    (patient) => patient.status === "active",
  );
  const [patientPage, setPatientPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);
  const patientsPage = Math.min(patientPage, lastPage(active.length, dashboardPageSize));
  const requestsPage = Math.min(requestPage, lastPage(requests.length, dashboardPageSize));
  return (
    <>
      <PageHeader
        title={`안녕하세요, ${state.profile.name} 선생님`}
        description="담당 산모와 새로운 연결 요청을 확인하세요."
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DashboardCard
          title="담당 산모"
          count={loading || loadError ? undefined : active.length}
          unit="명"
          action={
            <Link href="/patients" aria-label="담당 산모 전체 보기" className={dashboardActionClass}>
              <UsersRound size={16} aria-hidden="true" />
              전체 보기
            </Link>
          }
          footer={!loading && !loadError && (
            <DoctorPagination label="대시보드 담당 산모 페이지" page={patientsPage} pageSize={dashboardPageSize}
              total={active.length} onPageChange={setPatientPage} />
          )}
        >
          {!loading && !loadError && active.length === 0 ? (
            <EmptyState
              title="관리 중인 산모가 없습니다"
              description="산모의 연결 요청을 수락하면 목록에 표시됩니다."
            />
          ) : (
            <DashboardList items={active.slice((patientsPage - 1) * dashboardPageSize, patientsPage * dashboardPageSize).map((patient) => ({
              id: patient.id,
              href: `/patients/${patient.id}`,
              title: patient.name,
              meta: [weekLabel(patient), patient.babyName, `임신 ID ${patient.id}`].filter(Boolean).join(" · "),
              details: (
                <dl className="space-y-1 text-xs leading-4">
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-[#58727F]">40주 기준 예정일</dt>
                    <dd className="tabular-nums">{doctorDate(patient.dueDateAt40Weeks)}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-[#58727F]">예측 분만일</dt>
                    <dd className="tabular-nums">{doctorDate(patient.predictedDeliveryDate)}</dd>
                  </div>
                </dl>
              ),
            }))} />
          )}
        </DashboardCard>
        <DashboardCard
          title="연결 요청"
          count={loading || loadError ? undefined : requests.length}
          action={
            <Link
              href="/patients/connect"
              aria-label="연결 요청 전체 보기"
              className={dashboardActionClass}
            >
              <Link2 size={16} aria-hidden="true" />
              전체 보기
            </Link>
          }
          footer={!loading && !loadError && (
            <DoctorPagination label="대시보드 연결 요청 페이지" page={requestsPage} pageSize={dashboardPageSize}
              total={requests.length} onPageChange={setRequestPage} disabled={requestActionsDisabled} />
          )}
        >
          {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
          {!loading && !loadError && requests.length === 0 ? (
            <EmptyState title="새로운 연결 요청이 없습니다"
              description="산모가 의료진을 선택해 연결을 요청하면 여기에 표시됩니다." />
          ) : (
            <DashboardList items={requests.slice((requestsPage - 1) * dashboardPageSize, requestsPage * dashboardPageSize).map((request) => ({
              id: request.id,
              href: `/patients/connect?requestId=${request.id}`,
              title: request.mother_name,
              meta: `임신 ID ${request.pregnancy_id} · 요청일 ${doctorDate(request.requested_at)}`,
              actions: (
                <CareRequestActions
                  request={request}
                  busy={busy === request.id}
                  disabled={requestActionsDisabled}
                  onDecision={decide}
                />
              ),
            }))} />
          )}
        </DashboardCard>
        <TodayAppointments />
        <RecentRecords />
      </div>
    </>
  );
}
