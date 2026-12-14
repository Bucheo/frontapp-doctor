import type { DoctorCareRequestDTO } from "@/types/doctor/doctor-patient.type";

const buttonClass =
  "inline-flex min-h-9 min-w-14 items-center justify-center whitespace-nowrap rounded-lg border px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168B86] disabled:opacity-45";

export default function CareRequestActions({
  request,
  busy,
  disabled,
  onDecision,
}: {
  request: DoctorCareRequestDTO;
  busy: boolean;
  disabled: boolean;
  onDecision: (id: number, decision: "APPROVED" | "REJECTED") => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={`${buttonClass} border-[#DBE4E8] bg-white text-[#49616E] enabled:hover:bg-[#F6F9FA]`}
        aria-label={`${request.mother_name} 연결 요청 거절`}
        disabled={disabled}
        onClick={() => onDecision(request.id, "REJECTED")}
      >
        거절
      </button>
      <button
        type="button"
        className={`${buttonClass} border-transparent bg-[#168B86] text-white enabled:hover:bg-[#10716D]`}
        aria-label={`${request.mother_name} 연결 요청 수락`}
        disabled={disabled}
        onClick={() => onDecision(request.id, "APPROVED")}
      >
        {busy ? "처리 중…" : "수락"}
      </button>
    </div>
  );
}
