import type { ReactNode } from "react";

interface ChartBoxMetaPanelProps {
  defaultTitle: string;
  apiSubtitle?: string;
  children: ReactNode;
}

export default function ChartBoxMetaPanel({
  defaultTitle,
  apiSubtitle,
  children,
}: ChartBoxMetaPanelProps) {
  return (
    <div
      className="rounded-2xl border p-4 shadow-sm"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div
        className="mb-3 pb-2 border-b"
        style={{ borderColor: "var(--color-border)" }}
      >
        <h4
          className="text-sm font-semibold"
          style={{ color: "var(--color-text)" }}
        >
          {defaultTitle}
        </h4>
        {apiSubtitle && (
          <p
            className="text-xs mt-1"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {apiSubtitle}
          </p>
        )}
      </div>

      {children}
    </div>
  );
}
