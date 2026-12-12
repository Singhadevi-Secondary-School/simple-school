"use client";

import { useEffect, useState } from "react";
import { CHILD_LOCK_STORAGE_KEY, setChildLockActive } from "@/lib/childLock";

export function useChildLock() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    function syncFromStorage() {
      setIsActive(
        window.localStorage.getItem(CHILD_LOCK_STORAGE_KEY) === "true",
      );
    }

    syncFromStorage();
    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  function toggle() {
    const nextIsActive = !isActive;
    setChildLockActive(nextIsActive);
    setIsActive(nextIsActive);
  }

  return { isActive, toggle };
}
