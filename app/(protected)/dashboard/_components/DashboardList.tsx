import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { doctorListMetaClass, doctorListTitleClass } from "@/components/doctor/DoctorUI";

export const dashboardPageSize = 5;
export const dashboardActionClass =
  "inline-flex min-h-8 shrink-0 items-center text-sm font-medium text-[#168B86] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168B86]";

export default function DashboardList({
  items,
}: {
  items: { id: number | string; href: string; title: string; meta: string }[];
}) {
  return (
    <ul className="divide-y divide-[#E7EDF1]">
      {items.map(({ id, href, title, meta }) => (
        <li key={id}>
          <Link href={href} className="flex min-h-17 items-center gap-4 px-1 py-3 hover:bg-[#F4FAF9] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168B86]">
            <div className="min-w-0 flex-1">
              <p title={title} className={`truncate ${doctorListTitleClass}`}>{title}</p>
              <p title={meta} className={`mt-1 truncate ${doctorListMetaClass}`}>{meta}</p>
            </div>
            <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#58727F]" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
