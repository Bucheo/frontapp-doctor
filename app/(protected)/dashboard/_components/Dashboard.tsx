"use client";

import Link from "next/link";
import { useState } from "react";
import DoctorPagination, { lastPage } from "@/components/doctor/DoctorPagination";
import TodayAppointments from "./TodayAppointments";
import RecentRecords from "./RecentRecords";
import { Link2, UsersRound } from "lucide-react";
import DashboardList, { dashboardActionClass, dashboardPageSize } from "./DashboardList";
import { doctorDate } from "@/lib/doctor";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import {
  Card,
  EmptyState,
  LinkButton,
  PageHeader,
} from "@/components/doctor/DoctorUI";

export default function Dashboard() {
  const { state, requests, loading, loadError } = useDoctor();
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
        action={
          <LinkButton href="/patients/connect">
            <Link2 size={16} />
            연결 요청 확인
          </LinkButton>
        }
      />
      <div className="mb-7 grid gap-6 grid-cols-2">
        {[
          {
            label: "관리 중인 산모",
            value: active.length,
            unit: "명",
            icon: UsersRound,
            href: "/patients",
          },
          {
            label: "수락 대기 중인 요청",
            value: requests.length,
            unit: "건",
            icon: Link2,
            href: "/patients/connect",
          },
        ].map(({ label, value, unit, icon: Icon, href }) => (
          <section
            key={label}
            className="rounded-2xl border border-[#E1E8EC] bg-white p-7"
          >
            <div className="flex items-center justify-between text-sm text-[#8297A2]">
              {label}
              <Link
                href={href}
                aria-label={`${label} 보기`}
                className="-m-2 inline-flex rounded-lg p-2 text-[#168B86] hover:bg-[#EDF7F5] focus-visible:outline-2 focus-visible:outline-[#168B86]"
              >
                <Icon size={20} aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-6 text-4xl font-semibold">
              {loading || loadError ? "—" : value}
              <span className="ml-2 text-sm font-normal text-[#8297A2]">
                {unit}
              </span>
            </p>
          </section>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="담당 산모" stablePageKey=""
          action={
            <Link href="/patients" className={dashboardActionClass}>
              전체 보기 →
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
              meta: `임신 ID ${patient.id}`,
            }))} />
          )}

        </Card>
        <Card
          title="연결 요청" stablePageKey=""
          action={
            <Link href="/patients/connect" className={dashboardActionClass}>전체 보기 →</Link>
          }
          footer={!loading && !loadError && (
            <DoctorPagination label="대시보드 연결 요청 페이지" page={requestsPage} pageSize={dashboardPageSize}
              total={requests.length} onPageChange={setRequestPage} />
          )}
        >
          {!loading && !loadError && requests.length === 0 ? (
            <EmptyState title="새로운 연결 요청이 없습니다"
              description="산모가 의료진을 선택해 연결을 요청하면 여기에 표시됩니다." />
          ) : (
            <DashboardList items={requests.slice((requestsPage - 1) * dashboardPageSize, requestsPage * dashboardPageSize).map((request) => ({
              id: request.id,
              href: `/directory/${request.pregnancy_id}`,
              title: request.mother_name,
              meta: `임신 ID ${request.pregnancy_id} · 요청일 ${doctorDate(request.requested_at)}`,
            }))} />
          )}
        </Card>
        <TodayAppointments />
        <RecentRecords />
      </div>
    </>
  );
}
