import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { ChartBoxMeta, MinistryTab } from "../types";
import { getChartBoxMeta } from "../utils/storage";

interface ChartBoxMetaPanelProps {
  tab: MinistryTab;
  panelId: string;
  defaultTitle: string;
  defaultSubtitle?: string;
  children: ReactNode;
}

const makeDefaultMeta = (
  defaultTitle: string,
  defaultSubtitle = "",
): ChartBoxMeta => ({
  title: defaultTitle,
  subtitle: defaultSubtitle || "No subtitle added.",
  note: "No note added.",
  dataSource: "Manual data entry",
  entryUpdatedAt: "Not updated yet",
});

export default function ChartBoxMetaPanel({
  tab,
  panelId,
  defaultTitle,
  defaultSubtitle = "",
  children,
}: ChartBoxMetaPanelProps) {
  const normalizedPanelId = useMemo(
    () => (panelId ?? "").trim().toLowerCase(),
    [panelId],
  );

  const [meta, setMeta] = useState<ChartBoxMeta>(() => {
    const defaults = makeDefaultMeta(defaultTitle, defaultSubtitle);
    const stored = getChartBoxMeta(tab, normalizedPanelId);
    return stored ? { ...defaults, ...stored } : defaults;
  });

  useEffect(() => {
    const syncMeta = () => {
      const defaults = makeDefaultMeta(defaultTitle, defaultSubtitle);
      const stored = getChartBoxMeta(tab, normalizedPanelId);
      setMeta(stored ? { ...defaults, ...stored } : defaults);
    };
    syncMeta();
    window.addEventListener("chart-meta-updated", syncMeta);
    return () => window.removeEventListener("chart-meta-updated", syncMeta);
  }, [tab, normalizedPanelId, defaultTitle, defaultSubtitle]);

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
          {meta.title}
        </h4>
        <p
          className="text-xs mt-1"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {meta.subtitle || "No subtitle added."}
        </p>
      </div>

      {children}

      <div
        className="mt-4 pt-3 border-t space-y-1 text-xs"
        style={{
          borderColor: "var(--color-border)",
          color: "var(--color-text-secondary)",
        }}
      >
        <p>
          <strong style={{ color: "var(--color-text)" }}>Note:</strong>{" "}
          {meta.note}
        </p>
        <p>
          <strong style={{ color: "var(--color-text)" }}>Data Source:</strong>{" "}
          {meta.dataSource}
        </p>
        <p>
          <strong style={{ color: "var(--color-text)" }}>
            Date of Entry Update:
          </strong>{" "}
          {meta.entryUpdatedAt}
        </p>
      </div>
    </div>
  );
}
