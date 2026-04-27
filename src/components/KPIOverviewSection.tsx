import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import {
  type ApiDynamicCategoryPayload,
  type ApiDynamicChartPayload,
  renderApiChartDynamic,
  safeLower,
} from "../utils/apiChartHelpersDynamic";
import ChartBoxMetaPanel from "./ChartBoxMetaPanel";

interface KPIOverviewSectionProps {
  categories: ApiDynamicCategoryPayload[];
}

interface KPIEntry {
  category: string;
  chart: ApiDynamicChartPayload;
}

export default function KPIOverviewSection({
  categories,
}: KPIOverviewSectionProps) {
  const { isDark } = useTheme();

  const kpiEntries = useMemo<KPIEntry[]>(() => {
    const entries: KPIEntry[] = [];
    categories.forEach((category) => {
      (category.charts || []).forEach((chart) => {
        if (safeLower(chart.chartBoxInfo?.chartType) === "kpi") {
          entries.push({ category: category.category, chart });
        }
      });
    });
    return entries;
  }, [categories]);

  if (kpiEntries.length === 0) return null;

  const textColor = isDark ? "#E2E8F0" : "#1E293B";
  const gridColor = isDark ? "#333333" : "#E2E8F0";
  const tooltipStyle = {
    backgroundColor: isDark ? "#222" : "#fff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };
  const tabColor = isDark ? "#1DCD9F" : "#476EAE";
  const tabColorAlt = isDark ? "#34D9AE" : "#6C8DC2";
  const tabColorMuted = isDark ? "#169976" : "#355D99";

  return (
    <section className="mb-2">
      <div
        className="rounded-xl border p-3 mb-3"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-surface-alt)",
        }}
      >
        <h3
          className="text-base font-semibold tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          KPI Overview
        </h3>
      </div>
      <div className="space-y-3">
        {kpiEntries.map(({ category, chart }, idx) => {
          const chartTitle =
            chart.title ||
            chart.chartBoxInfo?.title ||
            `KPI ${idx + 1}`;
          return (
            <ChartBoxMetaPanel
              key={`kpi-${category}-${chartTitle}-${idx}`}
              defaultTitle={chartTitle}
              apiSubtitle={chart.chartBoxInfo?.subTitle}
            >
              {renderApiChartDynamic(
                chart,
                "kpi",
                tabColor,
                tabColorAlt,
                tabColorMuted,
                textColor,
                gridColor,
                tooltipStyle,
                isDark,
              )}
            </ChartBoxMetaPanel>
          );
        })}
      </div>
    </section>
  );
}
