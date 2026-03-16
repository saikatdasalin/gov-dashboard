export type AppToastType = "success" | "error" | "info";

export interface AppToastPayload {
  message: string;
  type?: AppToastType;
}

export const APP_TOAST_EVENT = "app-toast";

export function showAppToast(payload: AppToastPayload): void {
  window.dispatchEvent(new CustomEvent(APP_TOAST_EVENT, { detail: payload }));
}
