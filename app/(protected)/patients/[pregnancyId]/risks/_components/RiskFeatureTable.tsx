import type {
  DoctorRecordDTO,
  FeatureSpec,
  RiskPredictionDTO,
} from "@/types/doctor/doctor-record.type";

function display(value: number | null | undefined) {
  return value == null
    ? "미입력"
    : value.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
}

export default function RiskFeatureTable({
  features,
  current,
  previous,
  prediction,
}: {
  features: FeatureSpec[];
  current: DoctorRecordDTO;
  previous?: DoctorRecordDTO;
  prediction?: RiskPredictionDTO;
}) {
  const days = previous
    ? (new Date(current.visited_at).getTime() -
        new Date(previous.visited_at).getTime()) /
      86400000
    : null;
  const weight = current.feature_values.maternal_weight_kg;
  const oldWeight = previous?.feature_values.maternal_weight_kg;
  const contributions =
    prediction?.status === "SUCCEEDED"
      ? (prediction.explanation?.items ?? [])
          .filter(
            (item) =>
              Number.isFinite(item.value) &&
              item.value !== 0 &&
              features.some((spec) => spec.key === item.key),
          )
          .sort(
            (first, second) => Math.abs(second.value) - Math.abs(first.value),
          )
      : [];
  const strongest = Math.max(
    0,
    ...contributions.map((item) => Math.abs(item.value)),
  );
  return (
    <section className="min-w-0 rounded-2xl border border-[#E0E8EC] bg-white p-6">
      <h2 className="font-semibold text-[#294451]">예측에 영향을 준 항목</h2>
      <p className="mt-3 text-xs leading-6 text-[#8297A2]">
        검진 입력값과 모델이 반환한 기여도를 함께 확인합니다.
      </p>
      {contributions.length > 0 ? (
        <ul className="mt-5 space-y-4 border-b border-[#E7EDF1] pb-5">
          {contributions.slice(0, 5).map((item) => (
            <li key={item.key}>
              <div className="flex justify-between gap-4 text-xs">
                <span className="font-medium text-[#496976]">
                  {features.find((spec) => spec.key === item.key)?.label}
                </span>
                <span
                  className={
                    item.direction === "increase"
                      ? "text-[#BE7848]"
                      : "text-[#168B86]"
                  }
                >
                  {item.direction === "increase" ? "위험 증가" : "위험 감소"} ·{" "}
                  {Math.abs(item.value).toFixed(3)}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[#F1F5F6]">
                <div
                  className={`h-full rounded-full ${item.direction === "increase" ? "bg-[#C7824C]" : "bg-[#51A99C]"}`}
                  style={{
                    width: `${(Math.abs(item.value) / strongest) * 100}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-xl bg-[#F5F8FA] p-4 text-sm text-[#8297A2]">
          항목별 기여도 결과가 없습니다.
        </p>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-y border-[#E7EDF1] bg-[#F6F9FA] text-[#6F8793]">
            <tr>
              {["입력 항목", "이번 검진", "이전 검진", "변화", "모델 기여"].map(
                (label) => (
                  <th
                    key={label}
                    className="px-2 py-3 font-medium whitespace-nowrap"
                  >
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF2F4]">
            {features
              .filter((spec) => spec.enabled)
              .map((spec) => {
                const value = current.feature_values[spec.key];
                const before = previous?.feature_values[spec.key];
                const delta =
                  spec.enabled && value != null && before != null
                    ? Math.round((value - before) * 100) / 100
                    : null;
                const contribution =
                  prediction?.status === "SUCCEEDED"
                    ? prediction.explanation?.items?.find(
                        (item) => item.key === spec.key,
                      )
                    : null;
                return (
                  <tr key={spec.key}>
                    <td className="px-2 py-4 leading-5 text-[#496976]">
                      {spec.label}
                      <span className="block text-[11px] text-[#92A3AD]">
                        {spec.unit}
                      </span>
                    </td>
                    <td className="px-2 py-4">
                      {spec.enabled ? display(value) : "정의 미확정"}
                    </td>
                    <td className="px-2 py-4 text-[#879BA6]">
                      {previous && spec.enabled ? display(before) : "—"}
                    </td>
                    <td className="px-2 py-4 tabular-nums">
                      {delta == null ? "—" : `${delta > 0 ? "+" : ""}${delta}`}
                    </td>
                    <td className="px-2 py-4 text-[#879BA6]">
                      {contribution && Number.isFinite(contribution.value)
                        ? `${contribution.direction === "increase" ? "↑" : "↓"} ${Math.abs(contribution.value).toFixed(3)}`
                        : "—"}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {days != null &&
        days > 0 &&
        weight != null &&
        oldWeight != null &&
        features.some((f) => f.key === "maternal_weight_kg") && (
          <p className="mt-5 rounded-xl bg-[#F3F7F9] p-4 text-xs leading-6 text-[#6F8793]">
            검진 간격 {days.toFixed(0)}일 · 주당 체중 변화{" "}
            {(((weight - oldWeight) / days) * 7).toFixed(2)} kg/주 (관측값 계산)
          </p>
        )}
    </section>
  );
}
