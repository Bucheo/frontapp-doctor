"use client";

import Link from "next/link";
import { useState } from "react";
import useStablePageHeight from "@/components/doctor/useStablePageHeight";
import DoctorPagination, { doctorListPageSize, lastPage } from "@/components/doctor/DoctorPagination";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import {
  Badge,
  Button,
  doctorListTitleClass,
  doctorListMetaClass,
  Field,
  EmptyState,
  inputClass,
  LinkButton,
  PageHeader,
} from "@/components/doctor/DoctorUI";
import { doctorDate, weekLabel, pregnancyStatusLabel } from "@/lib/doctor";

const emptySearch = { name: "", babyName: "", pregnancyId: "", birthDate: "", phone: "" };
const digits = (value: string) => value.replace(/\D/g, "");

export default function PatientList() {
  const { state, loading, loadError } = useDoctor();
  const [filter, setFilter] = useState<"active" | "ended">("active");
  const [page, setPage] = useState(1);
  const pageSize = doctorListPageSize;
  const [search, setSearch] = useState(emptySearch);
  const name = search.name.trim().toLowerCase();
  const babyName = search.babyName.trim().toLowerCase();
  const pregnancyId = search.pregnancyId.trim();
  const phone = digits(search.phone);
  const hasFilters = Boolean(name || babyName || pregnancyId || search.birthDate || search.phone.trim());
  const patients = state.patients.filter(
    (patient) =>
      patient.status === filter &&
      patient.name.toLowerCase().includes(name) &&
      patient.babyName.toLowerCase().includes(babyName) &&
      (!pregnancyId || patient.id === pregnancyId) &&
      (!search.birthDate || patient.birthDate === search.birthDate) &&
      (!search.phone.trim() || (phone && digits(patient.phone ?? "").includes(phone))),
  );

  function updateSearch(field: keyof typeof emptySearch, value: string) {
    setSearch((current) => ({ ...current, [field]: value }));
    setPage(1);
  }

  const currentPage = Math.min(page, lastPage(patients.length, pageSize));
  const listRef = useStablePageHeight(patients.length > pageSize, JSON.stringify([filter, search]));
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
        <div role="search" aria-label="담당 산모 검색"
          className="m-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
          <Field label="산모 이름">
            <input type="search" value={search.name} placeholder="산모 이름"
              onChange={(event) => updateSearch("name", event.target.value)} className={inputClass} />
          </Field>
          <Field label="태명">
            <input type="search" value={search.babyName} placeholder="태명"
              onChange={(event) => updateSearch("babyName", event.target.value)} className={inputClass} />
          </Field>
          <Field label="임신 ID">
            <input type="text" inputMode="numeric" value={search.pregnancyId} placeholder="임신 ID"
              onChange={(event) => updateSearch("pregnancyId", event.target.value)} className={inputClass} />
          </Field>
          <Field label="생년월일">
            <input type="date" value={search.birthDate}
              onChange={(event) => updateSearch("birthDate", event.target.value)} className={inputClass} />
          </Field>
          <Field label="전화번호">
            <input type="tel" value={search.phone} placeholder="전화번호 또는 뒷자리"
              onChange={(event) => updateSearch("phone", event.target.value)} className={inputClass} />
          </Field>
          <Button variant="secondary" className="justify-self-start whitespace-nowrap" disabled={!hasFilters}
            onClick={() => { setSearch(emptySearch); setPage(1); }}>
            초기화
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[50rem] text-left text-sm">
            <thead className="border-y border-[#EDF1F3] bg-[#FAFBFC] text-xs text-[#8297A2]">
              <tr>
                {[
                  "산모",
                  "전화번호",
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
                  <td className="whitespace-nowrap px-6 tabular-nums">{patient.phone?.trim() || "—"}</td>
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
                hasFilters ? "검색 결과가 없습니다" : "해당 상태의 산모가 없습니다"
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
