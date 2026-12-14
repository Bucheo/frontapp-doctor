import type { ReactNode } from "react";
import { Badge, Card } from "@/components/doctor/DoctorUI";

export default function DashboardCard({
  title,
  count,
  unit = "건",
  action,
  children,
  footer,
}: {
  title: string;
  count?: number;
  unit?: "명" | "건";
  action: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card
      title={title}
      titleClassName="text-xl leading-7"
      stablePageKey=""
      action={
        <div className="flex shrink-0 items-center gap-3">
          {count !== undefined && (
            <Badge><span className="tabular-nums">{count}{unit}</span></Badge>
          )}
          {action}
        </div>
      }
      footer={footer}
    >
      {children}
    </Card>
  );
}
