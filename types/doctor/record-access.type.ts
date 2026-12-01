import type { DoctorRecordDTO, RecordHistory } from "./doctor-record.type";
export interface RecordAccess {
  id: number;
  pregnancy_id: number;
  status:
    "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "REVOKED" | "EXPIRED";
  scope_version: string;
  purpose: string;
  requested_at: string;
  decided_at: string | null;
  decision_note: string;
  expires_at: string | null;
  revoked_at: string | null;
}
export type DirectoryPregnancyStatus = "active" | "ended";

export interface DirectoryPatient {
    pregnancy_id: number;
    mother_name: string;
    managed: boolean;
    pregnancy_status: DirectoryPregnancyStatus;
    access: RecordAccess | null;
    baby_names: string[];
    weeks: number | null;
    days: number | null;
    due_date: string | null;
    ended_on: string | null;
    last_visited_at: string | null;
    record_count: number;
}
export interface DirectoryOverview {
  patient: Omit<DirectoryPatient, "last_visited_at" | "record_count" | "access"> & { mother_phone: string };
  latest_record: DoctorRecordDTO | null;
  next_appointment: { scheduled_at: string; title: string } | null;
}
export interface DirectoryResult {
  items: DirectoryPatient[];
  total: number;
  page: number;
  page_size: number;
}
export interface SharedRecordSummary {
  id: number;
  title: string;
  visited_at: string;
  record_version: number;
  author_name: string;
  author_hospital: string;
}
export interface SharedRecordList {
  mother_name: string;
  access: RecordAccess | null;
  records: SharedRecordSummary[];
  total: number;
  page: number;
  page_size: number;
}
export interface SharedRecordDetail {
  record: DoctorRecordDTO;
  author_name: string;
  author_hospital: string;
  access: RecordAccess | null;
}
export interface SharedRecordHistory {
  history: RecordHistory;
  author_name: string;
  author_hospital: string;
  access: RecordAccess | null;
}
