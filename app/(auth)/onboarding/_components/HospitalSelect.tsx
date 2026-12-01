"use client";

import { useEffect, useRef, useState } from "react";
import { searchDoctorHospitalsApi } from "@/api/auth/doctor-auth.api";
import type { DoctorHospitalDTO } from "@/types/auth/doctor-auth.type";

type SearchResult = { query: string; items: DoctorHospitalDTO[]; error: string };

export default function HospitalSelect({ name, selectedId, onChange, inputClass, invalid }: {
    name: string; selectedId: number | null; onChange: (id: number | null, name: string) => void;
    inputClass: string; invalid: boolean;
}) {
    const [query, setQuery] = useState(name);
    const [open, setOpen] = useState(false);
    const [result, setResult] = useState<SearchResult>({ query: "", items: [], error: "" });
    const container = useRef<HTMLDivElement>(null);
    const term = query.trim();
    const current = result.query === term;
    const items = current ? result.items : [];
    const error = current ? result.error : "";
    const loading = open && Boolean(term) && !current;

    useEffect(() => {
        if (!open || !term) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await searchDoctorHospitalsApi(term, controller.signal);
                if (!controller.signal.aborted) setResult({ query: term, items: response.data ?? [], error: "" });
            } catch {
                if (!controller.signal.aborted) setResult({ query: term, items: [], error: "병원을 검색하지 못했습니다. 다시 시도해 주세요." });
            }
        }, 250);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [term, open]);

    return <div ref={container} className="relative" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
        <input id="doctor_hospital" value={query} role="combobox" aria-autocomplete="list" aria-expanded={open}
            aria-controls={open ? "hospital-options" : undefined} onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
            onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
                if (event.key === "ArrowDown") {
                    event.preventDefault(); setOpen(true);
                    container.current?.querySelector<HTMLButtonElement>("[role=option]")?.focus();
                }
            }}
            onChange={(event) => {
                setQuery(event.target.value); onChange(null, event.target.value); setOpen(true);
                setResult({ query: "", items: [], error: "" });
            }}
            autoComplete="off" placeholder="병원명 또는 주소 검색" aria-invalid={invalid} aria-describedby="hospital-help" className={inputClass} />
        <p id="hospital-help" className="mt-2 text-xs text-[#879FA7]">{selectedId ? "등록된 병원을 선택했습니다." : "병원명이나 주소로 검색한 뒤 소속 병원을 선택해 주세요."}</p>
        {open && <div id="hospital-options" role="listbox" aria-label="병원 검색 결과" className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-[#DCE5E9] bg-white p-2 shadow-lg">
            {!term && <p className="p-3 text-sm text-[#879FA7]">병원명 또는 주소를 입력해 주세요.</p>}
            {loading && <p role="status" className="p-3 text-sm text-[#879FA7]">검색 중입니다.</p>}
            {error && <p role="alert" className="p-3 text-sm text-red-700">{error}</p>}
            {term && !loading && !error && items.length === 0 && <p className="p-3 text-sm text-[#879FA7]">등록된 검색 결과가 없습니다. 병원명이나 주소를 확인해 주세요.</p>}
            {items.map((hospital, index) => <button key={hospital.id} type="button" role="option" aria-selected={selectedId === hospital.id}
                onClick={() => { onChange(hospital.id, hospital.hospital_name); setQuery(hospital.hospital_name); setOpen(false); }}
                onKeyDown={(event) => {
                    const options = container.current?.querySelectorAll<HTMLButtonElement>("[role=option]");
                    if (event.key === "ArrowDown") { event.preventDefault(); options?.[index + 1]?.focus(); }
                    if (event.key === "ArrowUp") { event.preventDefault(); if (index > 0) options?.[index - 1]?.focus(); else container.current?.querySelector("input")?.focus(); }
                    if (event.key === "Escape") { container.current?.querySelector("input")?.focus(); setOpen(false); }
                }}
                className="block w-full rounded-lg p-3 text-left hover:bg-[#F1F7FA] focus-visible:outline-2 focus-visible:outline-[#168B86]">
                <span className="block text-sm font-medium">{hospital.hospital_name}</span>
                <span className="mt-1 block text-xs leading-5 text-[#879FA7]">{hospital.hospital_address}</span>
                <span className="mt-1 block text-xs text-[#638D86]">{hospital.obgyn_specialist_count === null ? "의료기관 등록 목록" : `산부인과 전문의 신고 ${hospital.obgyn_specialist_count}명`}</span>
            </button>)}
            {items.length === 30 && <p className="border-t border-[#E6ECEE] p-3 text-xs text-[#879FA7]">검색 결과가 많습니다. 지역이나 병원명을 더 입력해 주세요.</p>}
        </div>}
    </div>;
}
