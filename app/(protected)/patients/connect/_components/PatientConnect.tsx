"use client";

import { useCallback, useState } from "react";
import DoctorPagination, { doctorListPageSize, lastPage } from "@/components/doctor/DoctorPagination";
import { RefreshCw } from "lucide-react";
import { useDoctor } from "@/components/doctor/DoctorProvider";
import CareRequestActions from "@/components/doctor/CareRequestActions";
import useStablePageHeight from "@/components/doctor/useStablePageHeight";
import {
  Badge,
  doctorListTitleClass,
  doctorListMetaClass,
  Button,
  EmptyState,
  PageHeader,
} from "@/components/doctor/DoctorUI";
import useCareRequestDecision from "@/components/doctor/useCareRequestDecision";
import { doctorDate, weekLabel } from "@/lib/doctor";

export default function PatientConnect({ requestId }: { requestId?: string }) {
  const { requests, loading, refreshing, loadError, refreshConnections } =
    useDoctor();
  const [page, setPage] = useState<number | null>(null);
  const pageSize = doctorListPageSize;
  const requestIndex = requests.findIndex((request) => String(request.id) === requestId);
  const requestedPage = requestIndex < 0 ? 1 : Math.floor(requestIndex / pageSize) + 1;
  const currentPage = Math.min(page ?? requestedPage, lastPage(requests.length, pageSize));
  const listRef = useStablePageHeight(requests.length > pageSize, requestId);
  const scrollToRequest = useCallback((node: HTMLTableRowElement | null) => {
    node?.scrollIntoView({ block: "nearest" });
  }, []);
  const { busy, error, decide } = useCareRequestDecision();
  const processing = refreshing || busy !== null;

  return (
    <>
      <PageHeader
        title="연결 요청"
        description="산모가 병원과 의료진을 선택해 보낸 연결 요청을 확인합니다."
        action={
          <Button
            variant="secondary"
            disabled={processing}
            onClick={refreshConnections}
          >
            <RefreshCw size={16} />
            새로고침
          </Button>
        }
      />
      <section ref={listRef} className="flex flex-col overflow-hidden rounded-2xl border border-[#E1E8EC] bg-white">
        <div className="flex items-start justify-between gap-4 px-6 py-6">
          <div>
            <h2 className="text-base font-semibold text-[#294451]">수락 대기 중인 요청</h2>
            <p className={`mt-1 ${doctorListMetaClass}`}>
              수락한 임신은 담당 산모 목록에 추가됩니다.
            </p>
          </div>
          {!loading && !loadError && <Badge>{requests.length}건</Badge>}
        </div>
        {(error || loadError) && (
          <p role="alert" className="mx-6 mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error || loadError}
          </p>
        )}
        <div className="flex-1">
          {loading ? (
            <p role="status" className="py-12 text-center text-sm text-[#879FA7]">
              연결 요청을 불러오고 있습니다.
            </p>
          ) : !loadError && requests.length === 0 ? (
            <EmptyState
              title="새로운 연결 요청이 없습니다"
              description="산모가 앱에서 의료진을 선택해 요청하면 이곳에 표시됩니다."
            />
          ) : requests.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-y border-[#EDF1F3] bg-[#FAFBFC] text-xs text-[#8297A2]">
                  <tr>
                    <th scope="col" className="w-1/3 px-4 py-4 font-medium sm:px-6">산모</th>
                    <th scope="col" className="px-4 py-4 font-medium sm:px-6">생년월일</th>
                    <th scope="col" className="px-4 py-4 font-medium sm:px-6">전화번호 뒷자리</th>
                    <th scope="col" className="px-4 py-4 font-medium sm:px-6">임신 주수</th>
                    <th scope="col" className="px-4 py-4 font-medium sm:px-6">요청일</th>
                    <th scope="col" className="w-36 px-4 py-4 font-medium sm:px-6">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1F3]">
                  {requests.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((request) => {
                    const selected = String(request.id) === requestId;
                    const { weeks, days } = request;
                    return (
                      <tr
                        key={request.id}
                        ref={page === null && selected ? scrollToRequest : undefined}
                        className={selected ? "bg-[#EAF6F4]" : "focus-within:bg-[#F4FAF9]"}
                      >
                        <td className="px-4 py-6 sm:px-6">
                          <p className={doctorListTitleClass}>{request.mother_name}</p>
                          <p className={`mt-1 ${doctorListMetaClass}`}>
                            임신 ID {request.pregnancy_id}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 tabular-nums sm:px-6">
                          {doctorDate(request.mother_birth_date ?? "")}
                        </td>
                        <td className="whitespace-nowrap px-4 tabular-nums sm:px-6">
                          {request.mother_phone_last4 || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 tabular-nums sm:px-6">
                          {weeks == null || days == null ? "—" : weekLabel({ weeks, days })}
                        </td>
                        <td className="whitespace-nowrap px-4 tabular-nums sm:px-6">
                          {doctorDate(request.requested_at)}
                        </td>
                        <td className="px-4 sm:px-6">
                          <CareRequestActions
                            request={request}
                            busy={busy === request.id}
                            disabled={processing}
                            onDecision={decide}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {!loading && !loadError && (
          <DoctorPagination label="연결 요청 페이지" page={currentPage} pageSize={pageSize}
            total={requests.length} onPageChange={setPage} disabled={processing} />
        )}
      </section>
    </>
  );
}
