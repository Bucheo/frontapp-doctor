"use client";

import Link from "next/link";
import { useState } from "react";
import useStablePageHeight from "@/components/doctor/useStablePageHeight";
import DoctorPagination, { doctorListPageSize, lastPage } from "@/components/doctor/DoctorPagination";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import {
  Badge,
  doctorListTitleClass,
  doctorListMetaClass,
  Field,
  EmptyState,
  inputClass,
  LinkButton,
  PageHeader,
} from "@/components/doctor/DoctorUI";
import { doctorDate, weekLabel, pregnancyStatusLabel } from "@/lib/doctor";

export default function PatientList() {
  const { state, loading, loadError } = useDoctor();
  const [filter, setFilter] = useState<"active" | "ended">("active");
  const [page, setPage] = useState(1);
  const pageSize = doctorListPageSize;
  const [query, setQuery] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const patients = state.patients.filter(
    (patient) =>
      patient.status === filter &&
      (!birthDate || patient.birthDate === birthDate) &&
      `${patient.name} ${patient.babyName} ${patient.id}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  const currentPage = Math.min(page, lastPage(patients.length, pageSize));
  const listRef = useStablePageHeight(patients.length > pageSize, JSON.stringify([filter, query, birthDate]));
  return (
    <>
      <PageHeader
        title="담당 산모"
        description="수락한 임신을 기준으로 현재 관리와 과거 관리 이력을 구분합니다."
        action={
          <LinkButton href="/patients/connect">연결 요청 확인</LinkButton>
        }
      />
      <section ref={listRef} className="flex flex-col overflow-hidden rounded-2xl border border-[#E1E8EC] bg-white">
        <div className="flex gap-7 border-b border-[#E8EEF1] px-6 pt-6">
          {(
            [
              { key: "active", label: "현재 임신" },
              { key: "ended", label: "이전 임신" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => { setFilter(tab.key); setPage(1); }}
              className={`border-b-2 pb-5 text-sm font-semibold ${filter === tab.key ? "border-[#168B86] text-[#168B86]" : "border-transparent text-[#95A4AD]"}`}
            >
              {tab.label}
              <span className="ml-2 rounded-md bg-[#F1F5F6] px-2 py-1 text-xs">
                {loading || loadError
                  ? "—"
                  : state.patients.filter(
                      (patient) => patient.status === tab.key,
                    ).length}
              </span>
            </button>
          ))}
        </div>
        <div className="m-6 flex flex-wrap items-end gap-4">
          <Field label="산모 이름·태명·임신 ID">
            <input
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="이름, 태명 또는 임신 ID 검색"
              className={`${inputClass} min-w-64`}
            />
          </Field>
          <Field label="생년월일">
            <input type="date" value={birthDate} onChange={(event) => { setBirthDate(event.target.value); setPage(1); }} className={inputClass} />
          </Field>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead className="border-y border-[#EDF1F3] bg-[#FAFBFC] text-xs text-[#8297A2]">
              <tr>
                {[
                  "산모",
                  filter === "ended" ? "종료일 기준 주수" : "임신 주수",
                  "출산 예정일",
                  ...(filter === "ended" ? ["종료일"] : []),
                  "임신 상태",
                  ...(filter === "active" ? ["관리"] : []),
                ].map((label) => (
                  <th key={label} className="px-6 py-4 font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F3]">
              {patients.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((patient) => (
                <tr key={patient.id} className="relative hover:bg-[#F4FAF9] focus-within:bg-[#F4FAF9]">
                  <td className="px-6 py-6">
                    <Link
                      href={`/patients/${patient.id}`}
                      className={`${doctorListTitleClass} hover:text-teal-800 after:absolute after:inset-0`}
                      aria-label={`${patient.name} 산모 상세 보기`}
                    >
                      {patient.name}
                    </Link>
                    <p className={`mt-1 ${doctorListMetaClass}`}>
                      임신 ID {patient.id}
                      {patient.babyName && ` · ${patient.babyName}`}
                      {patient.birthDate && ` · ${doctorDate(patient.birthDate)}`}
                    </p>
                  </td>
                  <td className="px-6">{weekLabel(patient)}</td>
                  <td className="px-6 py-3">
                    <dl className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <dt className="text-[#58727F]">40주 기준 예정일</dt>
                        <dd className="whitespace-nowrap tabular-nums">{doctorDate(patient.dueDateAt40Weeks)}</dd>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <dt className="text-[#58727F]">예측 분만일</dt>
                        <dd className="whitespace-nowrap tabular-nums">{doctorDate(patient.predictedDeliveryDate)}</dd>
                      </div>
                    </dl>
                  </td>
                  {filter === "ended" && (
                    <td className="px-6">{doctorDate(patient.endedOn ?? "")}</td>
                  )}
                  <td className="px-6">
                    <Badge tone={filter === "ended" ? "neutral" : "teal"}>
                      {pregnancyStatusLabel(patient)}
                    </Badge>
                  </td>
                  {patient.status === "active" && <td className="px-6">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {/* 상세 링크가 행 전체를 덮으므로 일정 버튼은 별도 클릭 영역을 유지합니다. */}
                        <Link
                          href={`/patients/${patient.id}/appointments?new=1`}
                          className="relative z-10 font-semibold text-[#168B86] hover:underline"
                          aria-label={`${patient.name} 방문 일정 등록`}
                        >
                          일정 등록
                        </Link>
                    </div>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading ? (
          <p role="status" className="p-12 text-center text-sm text-[#8297A2]">
            담당 목록을 불러오고 있습니다.
          </p>
        ) : (
          !loadError &&
          patients.length === 0 && (
            <EmptyState
              title={
                query || birthDate ? "검색 결과가 없습니다" : "해당 상태의 산모가 없습니다"
              }
              description="수락한 임신만 담당 목록에 표시됩니다."
            />
          )
        )}
        {!loading && !loadError && (
          <DoctorPagination label="담당 산모 페이지" page={currentPage} pageSize={pageSize}
            total={patients.length} onPageChange={setPage} />
        )}
      </section>
    </>
  );
}
