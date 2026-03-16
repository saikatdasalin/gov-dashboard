import { useEffect, useState } from "react";
import { APP_TOAST_EVENT, type AppToastPayload, type AppToastType } from "../utils/toast";

interface ToastItem {
  id: number;
  message: string;
  type: AppToastType;
}

const TOAST_DURATION_MS = 3200;

export default function AppToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<AppToastPayload>;
      const payload = customEvent.detail;
      if (!payload?.message) return;

      const id = Date.now() + Math.floor(Math.random() * 1000);
      const next: ToastItem = {
        id,
        message: payload.message,
        type: payload.type ?? "info",
      };

      setItems((prev) => [...prev, next]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, TOAST_DURATION_MS);
    };

    window.addEventListener(APP_TOAST_EVENT, handler);
    return () => window.removeEventListener(APP_TOAST_EVENT, handler);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[999] space-y-2">
      {items.map((item) => {
        const backgroundColor =
          item.type === "success"
            ? "#16a34a"
            : item.type === "error"
              ? "#dc2626"
              : "#2563eb";
        return (
          <div
            key={item.id}
            className="rounded-lg px-4 py-2.5 text-sm text-white shadow-lg"
            style={{ backgroundColor }}
          >
            {item.message}
          </div>
        );
      })}
    </div>
  );
}
