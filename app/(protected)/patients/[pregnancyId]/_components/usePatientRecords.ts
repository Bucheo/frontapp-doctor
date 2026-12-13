"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDoctorRecordsApi,
  getFeatureSchemaApi,
} from "@/api/doctor/doctor-record.api";
import type {
  DoctorRecordDTO,
  FeatureSchemaDTO,
} from "@/types/doctor/doctor-record.type";

export default function usePatientRecords(
  pregnancyId: string,
  enabled: boolean,
  page?: number,
  pageSize = 10,
  recordId?: number,
) {
  const [records, setRecords] = useState<DoctorRecordDTO[]>([]);
  const [schema, setSchema] = useState<FeatureSchemaDTO | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [total, setTotal] = useState(0);
  const [firstPageRecord, setFirstPageRecord] = useState<{ pregnancyId: string; record?: DoctorRecordDTO }>();
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  const key = `${pregnancyId}:${page}:${pageSize}:${recordId}:${revision}`;
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    // 검진 값과 필드 정의를 같은 응답 묶음으로 갱신해 구형 기록도 올바른 단위로 표시합니다.
    Promise.all([
      getDoctorRecordsApi(pregnancyId, controller.signal, page === undefined && recordId === undefined ? undefined : { page, pageSize, recordId }),
      getFeatureSchemaApi(controller.signal),
    ])
      .then(([data, catalog]) => {
        if (!controller.signal.aborted) {
          setRecords(data.records);
          setTotal(data.total ?? data.records.length);
          setCurrentPage(data.page ?? 1);
          if (page !== undefined && (data.page ?? 1) === 1) {
            setFirstPageRecord({ pregnancyId, record: data.records[0] });
          }
          setSchema(catalog);
          setError("");
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setRecords([]);
          setError(
            cause instanceof Error
              ? cause.message
              : "검진 정보를 불러오지 못했습니다.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(key);
      });
    return () => controller.abort();
  }, [pregnancyId, enabled, key, page, pageSize, recordId]);
  const loading = enabled && loadedKey !== key;
  const keepPage = page !== undefined && loadedKey.startsWith(`${pregnancyId}:`);
  return {
    records: loading && !keepPage ? [] : records,
    total: loading && !keepPage ? undefined : total,
    currentPage,
    firstRecord: firstPageRecord?.pregnancyId === pregnancyId ? firstPageRecord.record : undefined,
    schema,
    loading,
    error: loading ? "" : error,
    refresh,
  };
}
