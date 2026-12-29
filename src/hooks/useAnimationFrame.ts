import { useEffect, useRef } from "react";

export function useAnimationFrame(
  active: boolean,
  callback: (time: number) => void
) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const tick = (time: number) => {
      callbackRef.current(time);
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active]);
}
