/**
 * useOnboardingState — Tracks whether onboarding has been completed.
 *
 * Uses localStorage so the wizard only shows once per browser.
 * The key is scoped to the Claw3D app to avoid collisions.
 */
import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "claw3d:onboarding:completed";
const COMPLETED_CHANGED_EVENT = "claw3d:onboarding:changed";

const readCompleted = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const writeCompleted = (value: boolean): void => {
  if (typeof window === "undefined") return;
  try {
    if (value) {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage might be unavailable in some environments.
  }
};

const subscribeToCompleted = (onStoreChange: () => void): (() => void) => {
  if (typeof window === "undefined") return () => {};
  const notify = () => onStoreChange();
  window.addEventListener("storage", notify);
  window.addEventListener(COMPLETED_CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(COMPLETED_CHANGED_EVENT, notify);
  };
};

const notifyCompletedChanged = (): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COMPLETED_CHANGED_EVENT));
};

export type OnboardingStateReturn = {
  /** Whether the wizard should be shown. */
  showOnboarding: boolean;
  /** Mark onboarding as complete (hides the wizard). */
  completeOnboarding: () => void;
  /** Reset onboarding (shows the wizard again). */
  resetOnboarding: () => void;
};

export const useOnboardingState = (): OnboardingStateReturn => {
  const completed = useSyncExternalStore(subscribeToCompleted, readCompleted, () => false);

  const completeOnboarding = useCallback(() => {
    writeCompleted(true);
    notifyCompletedChanged();
  }, []);

  const resetOnboarding = useCallback(() => {
    writeCompleted(false);
    notifyCompletedChanged();
  }, []);

  return {
    showOnboarding: !completed,
    completeOnboarding,
    resetOnboarding,
  };
};
