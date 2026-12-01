import DirectoryOverview from "./_components/DirectoryOverview";
import type { DoctorPatientPageProps } from "@/types/doctor/doctor.type";
export const instant = false;
export default async function Page({ params }: DoctorPatientPageProps) {
  const { pregnancyId } = await params;
  return <DirectoryOverview pregnancyId={pregnancyId} />;
}
