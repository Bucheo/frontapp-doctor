import { doctorWorkspaceRequest as request } from "./doctor-patient.api";
import type {
  DirectoryPregnancyStatus,
  DirectoryResult,
  RecordAccess,
  SharedRecordList,
  SharedRecordDetail,
  SharedRecordHistory,
} from "@/types/doctor/record-access.type";
const base = (id: string) => `/directory/${encodeURIComponent(id)}`;
export const searchPatientsApi = (
  {
    query,
    pregnancyStatus,
    page,
  }: {
    query: string;
    pregnancyStatus: DirectoryPregnancyStatus | "";
    page: number;
  },
  signal?: AbortSignal,
) => {
  const params = new URLSearchParams({ page: String(page), page_size: "10" });
  if (query) params.set("query", query);
  if (pregnancyStatus) params.set("pregnancy_status", pregnancyStatus);
  return request<DirectoryResult>(
    `/directory?${params}`,
    "GET",
    undefined,
    signal,
  );
};
export const requestRecordAccessApi = (
  id: number,
  values: { purpose: string; submission_key: string },
) =>
  request<RecordAccess>(`${base(String(id))}/access-requests`, "POST", values);
export const cancelRecordAccessApi = (id: number, accessId: number) =>
  request<RecordAccess>(
    `${base(String(id))}/access-requests/${accessId}/cancel`,
    "POST",
    {},
  );
export const getSharedRecordsApi = (
  id: string,
  page = 1,
  signal?: AbortSignal,
) =>
  request<SharedRecordList>(
    `${base(id)}/records?page=${page}`,
    "GET",
    undefined,
    signal,
  );
export const getSharedRecordApi = (
  id: string,
  recordId: string,
  signal?: AbortSignal,
) =>
  request<SharedRecordDetail>(
    `${base(id)}/records/${encodeURIComponent(recordId)}`,
    "GET",
    undefined,
    signal,
  );
export const getSharedHistoryApi = (
  id: string,
  recordId: string,
  page = 1,
  signal?: AbortSignal,
) =>
  request<SharedRecordHistory>(
    `${base(id)}/records/${encodeURIComponent(recordId)}/history?page=${page}`,
    "GET",
    undefined,
    signal,
  );
