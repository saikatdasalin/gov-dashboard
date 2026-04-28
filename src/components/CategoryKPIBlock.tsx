import { useTheme } from "../context/ThemeContext";
import {
  type ApiDynamicChartPayload,
  renderApiChartDynamic,
  safeLower,
} from "../utils/apiChartHelpersDynamic";
import ChartBoxMetaPanel from "./ChartBoxMetaPanel";

interface CategoryKPIBlockProps {
  charts: ApiDynamicChartPayload[];
}

export default function CategoryKPIBlock({ charts }: CategoryKPIBlockProps) {
  const { isDark } = useTheme();

  const kpiCharts = charts.filter(
    (chart) => safeLower(chart.chartBoxInfo?.chartType) === "kpi",
  );
  if (kpiCharts.length === 0) return null;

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
    <div className="space-y-3 mb-4">
      {kpiCharts.map((chart, idx) => {
        const chartTitle =
          chart.title || chart.chartBoxInfo?.title || `KPI ${idx + 1}`;
        return (
          <ChartBoxMetaPanel
            key={`kpi-${chartTitle}-${idx}`}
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
  );
}
