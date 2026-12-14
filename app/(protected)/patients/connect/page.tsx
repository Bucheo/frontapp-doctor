import { Suspense } from "react";
import PatientConnect from "./_components/PatientConnect";

// 인증 확인이 끝난 뒤 표시하는 화면이므로 즉시 탐색 검증에서 제외합니다.
export const instant = false;

type ConnectPageProps = {
  searchParams: Promise<{ requestId?: string | string[] }>;
};

export default function Page({ searchParams }: ConnectPageProps) {
  return (
    <Suspense fallback={<p role="status">연결 요청을 확인하고 있습니다.</p>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: ConnectPageProps) {
  const { requestId } = await searchParams;
  const selectedId = typeof requestId === "string" ? requestId : undefined;
  return <PatientConnect key={selectedId} requestId={selectedId} />;
}
