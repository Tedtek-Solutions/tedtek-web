export type AnalyticsConsent =
  | "loading"
  | "pending"
  | "accepted"
  | "declined";

const STORAGE_KEY = "tedtek:analytics-consent:v1";
const CHANGE_EVENT = "tedtek:analytics-consent";

let fallbackConsent: AnalyticsConsent | null = null;

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return "loading";

  if (fallbackConsent) return fallbackConsent;

  try {
    const value = localStorage.getItem(STORAGE_KEY);

    return value === "accepted" || value === "declined"
      ? value
      : "pending";
  } catch {
    return "pending";
  }
}

export function getServerConsent(): AnalyticsConsent {
  return "loading";
}

export function setAnalyticsConsent(
  value: "accepted" | "declined",
): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
    fallbackConsent = null;
  } catch {
    fallbackConsent = value;
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToConsent(
  callback: () => void,
): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}