import { useEffect, useRef, useState } from "react";

export interface DelayedLoading {
  isLoading: boolean;
  isVisible: boolean;
}

interface DelayedLoadingOptions {
  delay?: number;
  minDuration?: number;
}

/**
 * 로딩이 `delay`보다 빨리 끝나면 로딩 UI를 표시하지 않고, 한 번 표시되면 `minDuration` 동안 유지한다.
 * 이전 데이터가 없으면 `isLoading`인 동안 로딩 UI를 렌더링해 자리를 차지하고, `isVisible`일 때만 보이게 해야 레이아웃이 밀리지 않는다.
 */
export function useDelayedLoading(
  isLoading: boolean,
  { delay = 300, minDuration = 500 }: DelayedLoadingOptions = {}
): DelayedLoading {
  const [isVisible, setIsVisible] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (isLoading === isVisible) return;

    const wait = isLoading
      ? delay
      : Math.max(0, minDuration - (performance.now() - shownAtRef.current));
    const timer = setTimeout(() => {
      if (isLoading) shownAtRef.current = performance.now();
      setIsVisible(isLoading);
    }, wait);

    return () => clearTimeout(timer);
  }, [isLoading, isVisible, delay, minDuration]);

  return { isLoading: isLoading || isVisible, isVisible };
}
