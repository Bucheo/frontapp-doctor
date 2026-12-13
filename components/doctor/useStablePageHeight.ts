import { useCallback, useEffect, useState } from "react";

// 페이지에 행이 줄거나 다음 응답을 기다리는 동안 목록 높이를 유지합니다.
export default function useStablePageHeight(enabled = true, resetKey = "") {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => setElement(node), []);

  useEffect(() => {
    if (!element || !enabled) return;

    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth !== width) {
        width = element.clientWidth;
        element.style.removeProperty("min-height");
      }
      const height = element.getBoundingClientRect().height;
      if (height > (parseFloat(element.style.minHeight) || 0)) {
        element.style.minHeight = `${height}px`;
      }
    });

    observer.observe(element, { box: "border-box" });
    return () => {
      observer.disconnect();
      element.style.removeProperty("min-height");
    };
  }, [element, enabled, resetKey]);

  return enabled ? ref : undefined;
}
