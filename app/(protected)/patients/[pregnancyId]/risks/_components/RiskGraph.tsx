import { useEffect, useRef } from "react";
import type {
  DoctorRecordDTO,
  RiskKind,
  RiskPredictionDTO,
} from "@/types/doctor/doctor-record.type";
import { isPretermDistanceScore, pretermBands, riskTone, riskTones } from "@/lib/doctor-risk";

const DAY_MS = 86_400_000;

function visitWeek(visitedAt: string, dueDateAt40Weeks: string) {
  const visitDay = Date.parse(`${visitedAt.slice(0, 10)}T00:00:00Z`);
  const dueDay = Date.parse(`${dueDateAt40Weeks.slice(0, 10)}T00:00:00Z`);
  const days = 280 + (visitDay - dueDay) / DAY_MS;
  return Number.isInteger(days) && days >= 0
    ? `${Math.floor(days / 7)}주 ${days % 7}일`
    : null;
}

const graphY = (value: number) => 170 - value * 1.4;
const maternalLegend = [
  { tone: riskTones.low, points: 0 },
  { tone: riskTones.watch, points: 50 },
  { tone: riskTones.high, points: 100 },
].map(({ tone, points }) => ({ tone, label: tone.maternalLabel, range: `${points}점 기준` }));

const pretermLegend = [
  { tone: riskTones.low, range: `약 ${pretermBands.watch.toFixed(1)}점 미만` },
  { tone: riskTones.watch, range: `약 ${pretermBands.watch.toFixed(1)}~50.0점` },
  { tone: riskTones.high, range: "50.0점 초과" },
];

export function predictionValue(prediction?: RiskPredictionDTO) {
  if (prediction?.status !== "SUCCEEDED") return null;
  const value =
    prediction.output_kind === "PROBABILITY"
      ? prediction.probability == null
        ? null
        : prediction.probability * 100
      : prediction.output_kind === "RISK_INDEX"
        ? prediction.score_0_100
        : null;
  return value != null && Number.isFinite(value) && value >= 0 && value <= 100
    ? value
    : null;
}

export function predictionStatus(run?: RiskPredictionDTO) {
  if (run?.result?.reason) return run.result.reason;
  if (run?.result?.missing?.length) return "미입력 · " + run.result.missing.join(", ");
  if (run?.status === "FAILED") return "계산 실패";
  if (run?.status === "PENDING") return "계산 중";
  if (run?.status === "INSUFFICIENT_DATA") return "입력 부족";
  return "저장된 예측 없음";
}

export default function RiskGraph({
  records,
  kind,
  selectedId,
  dueDateAt40Weeks,
  onSelect,
}: {
  records: DoctorRecordDTO[];
  kind: RiskKind;
  selectedId?: number;
  dueDateAt40Weeks: string;
  onSelect: (id: number) => void;
}) {
  const scrollRegion = useRef<HTMLDivElement>(null);
  const minWidth = Math.max(620, 120 + (records.length - 1) * 82);
  const graphWidth = Math.max(850, minWidth);
  const visits = records.map((record, index) => ({
    record,
    run: record.predictions.find((item) => item.risk_kind === kind),
    week: visitWeek(record.visited_at, dueDateAt40Weeks),
    x: records.length === 1 ? graphWidth / 2 : 60 + index * (graphWidth - 120) / (records.length - 1),
  }));
  const selectedVisit = visits.find(({ record }) => record.id === selectedId);
  const selectedRun = selectedVisit?.run;
  const selectedX = selectedVisit?.x;

  useEffect(() => {
    const region = scrollRegion.current;
    if (!region || selectedX === undefined || region.scrollWidth <= region.clientWidth) return;

    const x = selectedX * region.scrollWidth / graphWidth;
    if (x - 32 < region.scrollLeft || x + 32 > region.scrollLeft + region.clientWidth) {
      region.scrollLeft = x - region.clientWidth / 2;
    }
  }, [graphWidth, selectedX]);
  const recent = visits.findLast(({ run }) => predictionValue(run) !== null)?.run;
  const latest = predictionValue(selectedRun) === null ? recent : selectedRun;
  // 입력·출력 정의와 모델 버전이 다른 결과는 같은 선으로 연결하지 않습니다.
  const plottedVisits = visits.map((visit) => {
    const { run } = visit;
    const score = predictionValue(run);
    const y = score !== null &&
      run?.model_version === latest?.model_version &&
      run?.feature_schema_version === latest?.feature_schema_version &&
      run?.output_kind === latest?.output_kind &&
      run?.output_definition === latest?.output_definition
      ? graphY(score)
      : null;
    return { ...visit, score, y };
  });
  const linePoints = plottedVisits.filter(({ y }) => y !== null);
  const legend = isPretermDistanceScore(latest)
    ? pretermLegend.map(({ tone, range }) => ({ tone, label: tone.label, range }))
    : kind === "MATERNAL"
      ? maternalLegend
      : [];
  return (
    <section className="rounded-2xl border border-[#E0E8EC] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-[#294451]">
          {kind === "MATERNAL" ? "산모 건강" : "조산 위험"} 예측 추이
        </h2>
        <span className="text-xs text-[#8297A2]">
          {latest?.output_definition ?? (latest?.model_version
            ? `모델 ${latest.model_version}`
            : "예측 결과 없음")}
        </span>
      </div>
      {legend.length > 0 && (
        <ul aria-label="위험도 범례" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
          {legend.map(({ tone, label, range }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-1.5 rounded-full" style={{ backgroundColor: tone.color }} />
              <span className="font-medium text-slate-700">{label}</span>
              {range && <span>{range}</span>}
            </li>
          ))}
        </ul>
      )}
      {kind === "MATERNAL" && (
        <p className="mt-2 text-xs text-slate-600">
          등급별 점수 기준점입니다. 위험 등급은 모델 분류 결과와 입력값에 적용된 위험도 규칙으로 정해집니다.
        </p>
      )}
      {records.length === 0 ? (
        <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-xl bg-[#F7FAFB] text-center">
          <p className="font-medium text-[#58727F]">아직 예측된 결과가 없습니다</p>
          <p className="mt-3 text-sm text-[#879BA6]">검진을 저장하면 결과를 확인할 수 있습니다.</p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-xs text-[#58727F]">
            그래프의 점이나 날짜를 누르면 해당 검진 결과를 볼 수 있습니다.
            {linePoints.length === 0 && " 아직 표시할 예측 점수가 없습니다."}
          </p>
          <div ref={scrollRegion} className="mt-2 overflow-x-auto">
            <svg
              viewBox={`0 0 ${graphWidth} 234`}
              role="group"
              aria-label="검진별 예측 추이와 날짜 선택"
              className="block w-full"
              style={{ minWidth }}
            >
              <g aria-hidden="true">
                {[0, 25, 50, 75, 100].map((value) => (
                  <g key={value}>
                    <line x1="60" x2={graphWidth - 60} y1={graphY(value)} y2={graphY(value)} stroke="#E3ECF0" strokeDasharray="4 5" />
                    <text x="40" y={graphY(value) + 4} textAnchor="end" fontSize="12" fill="#8297A2">
                      {value}
                    </text>
                  </g>
                ))}
                {linePoints.length > 1 && (
                  <polyline
                    points={linePoints.map(({ x, y }) => `${x},${y}`).join(" ")}
                    fill="none"
                    stroke="#8B9EA6"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                )}
              </g>
              {plottedVisits.map(({ record, run, week, score, x, y }) => {
                const selected = record.id === selectedId;
                const color = riskTone(run)?.color ?? "#475569";
                const scoreLabel = score === null
                  ? predictionStatus(run)
                  : score.toFixed(1) + (run?.output_kind === "PROBABILITY" ? "%" : "점");
                const label = [record.visited_at.slice(0, 10), record.title, week, scoreLabel].filter(Boolean).join(" · ");
                return (
                  <g
                    key={record.id}
                    role="button"
                    tabIndex={0}
                    aria-label={label}
                    aria-pressed={selected}
                    className="group cursor-pointer outline-none"
                    onClick={() => onSelect(record.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelect(record.id);
                      }
                    }}
                  >
                    <title>{label}</title>
                    <rect x={x - 36} y="12" width="72" height="214" rx="8"
                      fill="transparent" fillOpacity="0.65"
                      className="group-hover:fill-[#F0F8F7] group-focus-visible:fill-[#F0F8F7] group-focus-visible:stroke-[#168B86]" />
                    <g aria-hidden="true" pointerEvents="none">
                      {selected && (
                        <line x1={x} x2={x} y1="24" y2="182" stroke="#78969B" strokeDasharray="3 4" />
                      )}
                      {y !== null && (
                        <>
                          <circle cx={x} cy={y} r="8" fill={color} opacity="0"
                            className="group-hover:opacity-15 group-focus-visible:opacity-15" />
                          <circle cx={x} cy={y} r={selected ? 5 : 3.75} fill={color} stroke="white" strokeWidth="1.25" />
                          <text x={x} y={y - 11} textAnchor="middle" fontSize="12"
                            fontWeight={selected ? 650 : 500} fill={selected ? color : "#475569"}>
                            {score?.toFixed(1)}{run?.output_kind === "PROBABILITY" ? "%" : ""}
                          </text>
                        </>
                      )}
                      {selected && <rect x={x - 34} y="186" width="68" height="39" rx="6" fill="#E6F3F1" />}
                      <text x={x} y="201" textAnchor="middle" fontSize="12" fontWeight={selected ? 650 : 500}
                        fill={selected ? "#17645D" : "#475569"} className="group-hover:fill-[#17645D]">
                        {record.visited_at.slice(5, 10)}
                      </text>
                      <text x={x} y="216" textAnchor="middle" fontSize="10" fill={selected ? "#17645D" : "#58727F"}>
                        {week ?? "주수 —"}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}
