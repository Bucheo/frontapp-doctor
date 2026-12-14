import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { doctorListMetaClass, doctorListTitleClass } from "@/components/doctor/DoctorUI";

export const dashboardPageSize = 5;
export const dashboardActionClass =
  "inline-flex min-h-8 shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-[#168B86] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168B86]";

export default function DashboardList({
  items,
}: {
  items: { id: number | string; href: string; title: string; meta: string; details?: ReactNode; actions?: ReactNode }[];
}) {
  return (
    <ul className="divide-y divide-[#E7EDF1]">
      {items.map(({ id, href, title, meta, details, actions }) => (
        <li key={id} className="relative flex items-center gap-2 hover:bg-[#F4FAF9] focus-within:bg-[#F4FAF9]">
          <Link href={href} className="flex min-h-17 min-w-0 flex-1 items-center gap-4 px-1 py-3 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168B86]">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
              <div className="min-w-0 flex-[1_1_10rem]">
                <p title={title} className={`truncate ${doctorListTitleClass}`}>{title}</p>
                <p title={meta} className={`mt-1 truncate ${doctorListMetaClass}`}>{meta}</p>
              </div>
              {details && <div className="max-w-full shrink-0">{details}</div>}
            </div>
            {!actions && <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#58727F]" />}
          </Link>
          {actions && <div className="relative z-10 flex shrink-0 items-center gap-2 pr-1">{actions}</div>}
        </li>
      ))}
    </ul>
  );
}
