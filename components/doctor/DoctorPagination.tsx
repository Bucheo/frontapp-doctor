import { ChevronLeft, ChevronRight } from "lucide-react";

export const doctorListPageSize = 8;

export function lastPage(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}

const control = "inline-flex size-8 items-center justify-center rounded-md text-[#496976] hover:bg-[#EDF5F5] focus-visible:outline-2 focus-visible:outline-[#168B86] disabled:text-[#B6C3CA] disabled:hover:bg-transparent";

export default function DoctorPagination({
  label,
  page,
  pageSize,
  total,
  onPageChange,
  disabled = false,
  bordered = true,
}: {
  label: string;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  bordered?: boolean;
}) {
  const pages = lastPage(total, pageSize);
  const currentPage = Math.min(page, pages);

  return (
    <nav
      aria-label={label}
      className={`mt-auto flex items-center justify-center gap-1.5 px-3 py-2.5 ${bordered ? "border-t border-[#E7EDF1]" : ""}`}
    >
      {pages > 1 && (
        <button type="button" aria-label="이전 페이지" className={control}
          disabled={disabled || currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
      )}
      <span aria-current="page" aria-live="polite"
        className="inline-flex h-8 min-w-8 items-center justify-center px-2 text-xs font-medium tabular-nums text-[#294451]">
        {pages === 1 ? currentPage : `${currentPage} / ${pages}`}
      </span>
      {pages > 1 && (
        <button type="button" aria-label="다음 페이지" className={control}
          disabled={disabled || currentPage >= pages} onClick={() => onPageChange(currentPage + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}
    </nav>
  );
}
