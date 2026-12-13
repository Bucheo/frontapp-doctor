"use client";

import Link from "next/link";
import { useState } from "react";
import DoctorPagination from "@/components/doctor/DoctorPagination";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import {
  PatientNavigation,
  PatientUnavailable,
} from "@/components/doctor/PatientNavigation";
import { Badge, Card, EmptyState } from "@/components/doctor/DoctorUI";
import {
  findDoctorPatient,
  doctorDate,
  weekLabel,
  pregnancyStatusLabel,
} from "@/lib/doctor";
import usePatientRecords from "./usePatientRecords";
import NextAppointment from "./NextAppointment";
import {
  usePatientContext,
  PatientSymptoms,
  PatientContacts,
} from "./SharedPatientInfo";
import { CalendarDays, Clock3, FileText } from "lucide-react";

export default function PatientOverview({
  pregnancyId,
}: {
  pregnancyId: string;
}) {
  const { state } = useDoctor();
  const context = usePatientContext(pregnancyId);
  const patient = findDoctorPatient(state, pregnancyId);
  const [recordPage, setRecordPage] = useState(1);
  const { records, firstRecord, loading, error, refresh, total, currentPage } = usePatientRecords(
    pregnancyId,
    Boolean(patient),
    recordPage,
    1,
  );
  if (!patient) return <PatientUnavailable />;
  const selectedRecord = records[0];
  return (
    <>
      <PatientNavigation patient={patient} />
      <div className="mb-6 grid gap-5 md:grid-cols-3">
        {[
          {
            label:
              patient.status === "ended"
                ? "종료일 기준 주수"
                : "현재 임신 주수",
            value: weekLabel(patient),
            icon: Clock3,
          },
          {
            label: "출산 예정일 (40주 기준)",
            value: doctorDate(patient.dueDateAt40Weeks),
            prediction: doctorDate(patient.predictedDeliveryDate),
            icon: CalendarDays,
          },
          {
            label: "최근 검진",
            icon: FileText,
            value: firstRecord
              ? doctorDate(firstRecord.visited_at)
              : loading
                ? "확인 중"
                : error
                  ? "조회 실패"
                  : "기록 없음",
          },
        ].map(({ label, value, prediction, icon: Icon }) => (
          <section
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-[#E0E8EC] bg-white p-6"
          >
            <span className="rounded-xl bg-[#F0F6F6] p-3 text-[#80A8AA]">
              <Icon size={20} />
            </span>
            <div>
              <p className="text-xs text-[#879BA6]">{label}</p>
              <p className="mt-3 text-xl font-semibold text-[#35525F]">
                {value}
              </p>
              {prediction && (
                <p className="mt-2 flex flex-wrap gap-x-2 text-xs text-[#58727F]">
                  <span>예측 분만일</span>
                  <span className="whitespace-nowrap font-semibold tabular-nums text-[#35525F]">{prediction}</span>
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between rounded-xl bg-red-50 p-5 text-sm text-red-700"
        >
          <span>{error}</span>
          <button type="button" onClick={refresh} className="underline">
            다시 시도
          </button>
        </div>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="space-y-6">
          <PatientSymptoms context={context} />
          <Card
            title="최근 검진 기록"
            stablePageKey={pregnancyId}
            action={
              <Link
                href={`/patients/${pregnancyId}/records`}
                className="text-sm text-[#168B86]"
              >
                기록 조회
              </Link>
            }
            footer={!error && total != null && (
              <DoctorPagination label="개요 최근 검진 기록 페이지" page={currentPage} pageSize={1}
                total={total} onPageChange={setRecordPage} disabled={loading} bordered={false} />
            )}
          >
            {loading && !selectedRecord ? (
              <p role="status" className="py-8 text-sm text-[#879BA6]">
                검진 기록을 확인하고 있습니다.
              </p>
            ) : selectedRecord ? (
              <>
                <p className="text-xs text-[#879BA6]">
                  {doctorDate(selectedRecord.visited_at)} · #{selectedRecord.id}
                </p>
                <h2 className="mt-3 break-words font-semibold">{selectedRecord.title}</h2>
                <p className="mt-4 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-7 text-[#6F8793]">
                  {selectedRecord.notes || "검진 내용 미입력"}
                </p>
                <dl className="mt-5 flex flex-wrap gap-6 border-t border-[#E7EDF1] pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-[#879BA6]">혈압</dt>
                    <dd className="mt-2">
                      {selectedRecord.feature_values.systolic_bp_mmhg ?? "—"}/
                      {selectedRecord.feature_values.diastolic_bp_mmhg ?? "—"} mmHg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#879BA6]">체중</dt>
                    <dd className="mt-2">
                      {selectedRecord.feature_values.maternal_weight_kg ?? "—"} kg
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              !error && (
                <EmptyState
                  title="저장된 검진 기록이 없습니다"
                  description="새 검진 기록을 저장하면 이곳에 표시됩니다."
                />
              )
            )}

          </Card>
        </div>
        <div className="space-y-6">
          <PatientContacts context={context} patient={patient} />
          <NextAppointment pregnancyId={pregnancyId} />
          <Card title="입력값·위험 분석">
            <p className="text-sm leading-7 text-[#6F8793]">
              검진 날짜를 선택해 측정값과 위험도 결과를 확인하고 의료진
              검토 내용을 남깁니다.
            </p>
            <p className="mt-4 text-xs text-[#879BA6]">
              산모 위험지수와 조산 추정 결과는 연구용입니다.
            </p>
            <Link
              href={`/patients/${pregnancyId}/risks`}
              className="mt-6 inline-block text-sm font-semibold text-[#168B86]"
            >
              위험 분석 열기
            </Link>
          </Card>
          <Card title="연결 및 관리 상태">
            <p className="text-sm text-[#6F8793]">
              산모 요청 · 의료진 수락 완료
            </p>
            <div className="mt-4">
              <Badge tone={patient.status === "active" ? "teal" : "neutral"}>
                {pregnancyStatusLabel(patient)}
                {patient.status === "ended" && " · 열람 전용"}
              </Badge>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
