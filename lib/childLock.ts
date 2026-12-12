export const CHILD_LOCK_STORAGE_KEY = "simple-school-child-lock";
export const CHILD_LOCK_TOAST_MESSAGE = "Child lock active, No change made.";

export class ChildLockActiveError extends Error {
  constructor() {
    super(CHILD_LOCK_TOAST_MESSAGE);
    this.name = "ChildLockActiveError";
  }
}

export function isChildLockActive(): boolean {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(CHILD_LOCK_STORAGE_KEY) === "true"
  );
}

export function setChildLockActive(isActive: boolean): void {
  if (typeof window === "undefined") {
    throw new Error("Child lock can only be changed in the browser.");
  }
  window.localStorage.setItem(CHILD_LOCK_STORAGE_KEY, String(isActive));
}

export function assertChildLockInactive(): void {
  if (isChildLockActive()) {
    throw new ChildLockActiveError();
  }
}
