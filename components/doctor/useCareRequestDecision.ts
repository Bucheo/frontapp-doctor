import { useRef, useState } from "react";
import { decideCareRequestApi } from "@/api/doctor/doctor-patient.api";
import { useDoctor } from "./DoctorProvider";

export default function useCareRequestDecision() {
  const { refreshConnections, notify } = useDoctor();
  const deciding = useRef(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function decide(id: number, decision: "APPROVED" | "REJECTED") {
    if (deciding.current) return;
    deciding.current = true;
    setBusy(id);
    setError("");
    try {
      await decideCareRequestApi(id, decision);
      notify(
        decision === "APPROVED"
          ? "연결 요청을 수락했습니다."
          : "연결 요청을 거절했습니다.",
      );
      refreshConnections();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "요청을 처리하지 못했습니다.",
      );
      refreshConnections();
    } finally {
      deciding.current = false;
      setBusy(null);
    }
  }

  return { busy, error, decide };
}
