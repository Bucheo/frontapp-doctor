import { doctorWorkspaceRequest } from "./doctor-patient.api";
import type {
  RiskPredictionDTO,
  DoctorRecordCreateDTO,
  DoctorRecordDTO,
  FeatureSchemaDTO,
  ExamBaselineDTO,
  RiskKind,
  RiskReviewDTO,
  ReviewItem,
  DoctorRecordCorrectionDTO,
  RecordHistory,
} from "@/types/doctor/doctor-record.type";

export const getFeatureSchemaApi = (signal?: AbortSignal) =>
  doctorWorkspaceRequest<FeatureSchemaDTO>(
    "/feature-schema",
    "GET",
    undefined,
    signal,
  );
export const getExamBaselineApi = (pregnancyId: string, signal?: AbortSignal) =>
  doctorWorkspaceRequest<ExamBaselineDTO>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/exam-baseline`,
    "GET",
    undefined,
    signal,
  );

export const getRecentRecordsApi = (signal?: AbortSignal, page = 1, pageSize = 5) =>
  doctorWorkspaceRequest<{
    limit: number;
    total: number;
    page: number;
    page_size: number;
    items: {
      id: number;
      pregnancy_id: number;
      title: string;
      visited_at: string;
      mother_name: string;
    }[];
  }>(`/recent-records?page=${page}&page_size=${pageSize}`, "GET", undefined, signal);
export const getDoctorRecordsApi = (
  pregnancyId: string,
  signal?: AbortSignal,
  options?: { page?: number; pageSize: number; recordId?: number },
) => {
  const params = new URLSearchParams();
  if (options?.page != null) {
    params.set("page", String(options.page));
    params.set("page_size", String(options.pageSize));
  }
  if (options?.recordId != null) params.set("record_id", String(options.recordId));
  const query = params.size ? `?${params}` : "";
  return doctorWorkspaceRequest<{
    records: DoctorRecordDTO[];
    limit: number;
    total?: number;
    page?: number;
  }>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records${query}`,
    "GET",
    undefined,
    signal,
  );
};
export const createDoctorRecordApi = (
  pregnancyId: string,
  values: DoctorRecordCreateDTO,
) =>
  doctorWorkspaceRequest<{ id: number; prediction_status: RiskPredictionDTO["status"] | "PARTIAL" }>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records`,
    "POST",
    values,
  );
export const recalculateRecordRiskApi = (pregnancyId: string, recordId: number) =>
  doctorWorkspaceRequest<{ id: number; prediction_status: RiskPredictionDTO["status"] | "PARTIAL" }>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records/${recordId}/predictions`,
    "POST",
  );

export const saveRiskReviewApi = (
  pregnancyId: string,
  recordId: number,
  kind: RiskKind,
  values: {
    expected_version: number;
    expected_record_version: number;
    note_text: string;
    checked_items: ReviewItem[];
  },
) =>
  doctorWorkspaceRequest<RiskReviewDTO>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records/${recordId}/reviews/${kind}`,
    "PUT",
    values,
  );

export const getDoctorRecordApi = (
  pregnancyId: string,
  recordId: string,
  signal?: AbortSignal,
) =>
  doctorWorkspaceRequest<DoctorRecordDTO>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records/${encodeURIComponent(recordId)}`,
    "GET",
    undefined,
    signal,
  );
export const correctDoctorRecordApi = (
  pregnancyId: string,
  recordId: string,
  values: DoctorRecordCorrectionDTO,
) =>
  doctorWorkspaceRequest<{ id: number; record_version: number }>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records/${encodeURIComponent(recordId)}/corrections`,
    "POST",
    values,
  );
export const getRecordHistoryApi = (
  pregnancyId: string,
  recordId: string,
  page = 1,
  signal?: AbortSignal,
) =>
  doctorWorkspaceRequest<RecordHistory>(
    `/pregnancies/${encodeURIComponent(pregnancyId)}/records/${encodeURIComponent(recordId)}/history?page=${page}&page_size=10`,
    "GET",
    undefined,
    signal,
  );
