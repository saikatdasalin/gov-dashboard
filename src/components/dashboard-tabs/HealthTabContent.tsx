import { useEffect, useState, type ReactNode } from "react";
import { FiDownload, FiTable, FiTrendingUp } from "react-icons/fi";
import ChartBoxMetaPanel from "../ChartBoxMetaPanel";
import { useTheme } from "../../context/ThemeContext";
import { downloadRowsAsCSV } from "../../utils/download";
import {
  type ApiDynamicCategoryPayload,
  renderApiChartDynamic,
  resolveChartStyle,
  safeLower,
  shouldShowCategory,
  getDynamicRowsForDownload,
  ApiDynamicDataTable,
} from "../../utils/apiChartHelpersDynamic";
import CategoryKPIBlock from "../CategoryKPIBlock";

type ViewMode = "chart" | "table";

function Panel({ title, subtitle, children }: { title?: string; subtitle?: string; children: ReactNode }) {
  const safeTitle = title || "Chart";
  return (
    <ChartBoxMetaPanel defaultTitle={safeTitle} apiSubtitle={subtitle}>
      {children}
    </ChartBoxMetaPanel>
  );
}

export default function HealthTabContent({
  sectionSearch = "",
}: {
  sectionSearch?: string;
}) {
  const { isDark } = useTheme();
  const normalizedSectionSearch = sectionSearch.trim().toLowerCase();
  const [viewByCategory, setViewByCategory] = useState<Record<string, ViewMode>>({});

  const [apiCategories, setApiCategories] = useState<ApiDynamicCategoryPayload[]>([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const fetchChartData = async () => {
      setApiLoading(true);
      setApiError(null);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/health_ministry/chartData`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(`API error ${response.status}`);
        const payload = (await response.json()) as ApiDynamicCategoryPayload[];
        if (!ignore) setApiCategories(payload || []);
      } catch (err) {
        if (!ignore) {
          setApiError(err instanceof Error ? err.message : "Unable to load chart data");
          setApiCategories([]);
        }
      } finally {
        if (!ignore) setApiLoading(false);
      }
    };
    void fetchChartData();
    return () => { ignore = true; };
  }, []);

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

  const setCatMode = (catKey: string, mode: ViewMode) => {
    setViewByCategory((prev) => ({ ...prev, [catKey]: mode }));
  };

  return (
    <div className="space-y-6">
      {apiLoading && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>Loading health ministry chart data from API...</p>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-300 p-4" style={{ backgroundColor: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
          <p style={{ color: "#DC2626" }}>Unable to load API charts: {apiError}</p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>No health ministry chart categories available from API yet.</p>
        </div>
      )}

      {!apiLoading &&
        !apiError &&
        apiCategories
          .filter((cat) => shouldShowCategory(normalizedSectionSearch, cat))
          .map((category, catIndex) => {
            const catKey = category.category || "api-category";
            const catMode = viewByCategory[catKey] ?? "chart";
            const allCharts = category.charts || [];
            const kpiCharts = allCharts.filter(
              (c) => safeLower(c.chartBoxInfo?.chartType) === "kpi",
            );
            const nonKpiCharts = allCharts.filter(
              (c) => safeLower(c.chartBoxInfo?.chartType) !== "kpi",
            );
            if (nonKpiCharts.length === 0 && kpiCharts.length === 0) return null;
            return (
            <section key={catKey}>
              <div className="mb-4">
                <div className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
                  <h3 className="text-base font-semibold tracking-tight" style={{ color: "var(--color-text)" }}>{catIndex + 1}. {category.category}</h3>
                </div>
                <div className="flex items-center mt-2 gap-2">
                  <button onClick={() => setCatMode(catKey, "chart")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "chart" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "chart" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "chart" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "chart" ? "12px" : "8px", padding: catMode === "chart" ? "0.75rem" : "0.6rem" }} title="Show chart" aria-label="Show chart"><FiTrendingUp size={18} /></button>
                  <button onClick={() => setCatMode(catKey, "table")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "table" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "table" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "table" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "table" ? "12px" : "8px", padding: catMode === "table" ? "0.75rem" : "0.6rem" }} title="Show table" aria-label="Show table"><FiTable size={18} /></button>
                  <button onClick={() => { const allRows = category.charts.flatMap((c) => getDynamicRowsForDownload(c.data || [])); downloadRowsAsCSV(allRows, `health-${catKey}`); }} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: "var(--color-surface-alt)", color: "var(--color-text)", borderColor: "var(--color-border)", borderRadius: "8px", padding: "0.6rem" }} title="Download CSV" aria-label="Download CSV"><FiDownload size={18} /></button>
                </div>
              </div>
              <CategoryKPIBlock charts={kpiCharts} />
              {catMode === "chart" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {nonKpiCharts.map((chart, chartIdx) => {
                  const chartTitle = chart.title || chart.chartBoxInfo?.title || `Chart ${chartIdx + 1}`;
                  const chartStyle = resolveChartStyle(chart, chartIdx);
                  return (
                  <Panel key={`${catKey}-${chartTitle}`} title={chartTitle} subtitle={chart.chartBoxInfo?.subTitle}>
                    {renderApiChartDynamic(chart, chartStyle, tabColor, tabColorAlt, tabColorMuted, textColor, gridColor, tooltipStyle, isDark)}
                    <div className="mt-3 pt-3 border-t text-xs space-y-1" style={{ borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }}>
                      <div><strong style={{ color: "var(--color-text)" }}>Source:</strong> {chart.chartBoxInfo?.dataSource || "Unknown"}</div>
                      <div><strong style={{ color: "var(--color-text)" }}>Note:</strong> {chart.chartBoxInfo?.note || "N/A"}</div>
                      <div><strong style={{ color: "var(--color-text)" }}>Date:</strong> {new Date(chart.chartBoxInfo?.createdDate || chart.chartBoxInfo?.updatedDate || Date.now()).toLocaleString()}</div>
                    </div>
                  </Panel>
                  );
                })}
              </div>
              ) : (
              <div className="space-y-4">
                {nonKpiCharts.map((chart, chartIdx) => {
                  const chartTitle = chart.title || chart.chartBoxInfo?.title || `Chart ${chartIdx + 1}`;
                  return (
                    <Panel key={`${catKey}-table-${chartTitle}`} title={`${chartTitle} (Table)`}>
                      <ApiDynamicDataTable rows={chart.data || []} />
                    </Panel>
                  );
                })}
              </div>
              )}
            </section>
            );
          })}
    </div>
  );
}
