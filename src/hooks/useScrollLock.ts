import { useEffect } from "react";

let lockCount = 0;
let prevOverflow = "";

export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof document === "undefined") return;

    if (lockCount === 0) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.dataset.myOverlayOpen = "true";
    }
    lockCount += 1;

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.body.style.overflow = prevOverflow;
        delete document.documentElement.dataset.myOverlayOpen;
      }
    };
  }, [active]);
}
