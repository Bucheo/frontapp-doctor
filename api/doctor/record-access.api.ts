import { doctorWorkspaceRequest as request } from "./doctor-patient.api";
import type {
  DirectoryOverview,
  SharedRecordList,
  SharedRecordDetail,
  SharedRecordHistory,
} from "@/types/doctor/record-access.type";
const base = (id: string) => `/directory/${encodeURIComponent(id)}`;
export const getSharedRecordsApi = (
  id: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) =>
  request<SharedRecordList>(
    `${base(id)}/records?page=${page}&page_size=${pageSize}`,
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

export const getDirectoryOverviewApi = (id: string, signal?: AbortSignal) =>
  request<DirectoryOverview>(`${base(id)}/overview`, "GET", undefined, signal);
