import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  FiAlertCircle,
  FiDownload,
  FiTable,
  FiTrendingUp,
} from "react-icons/fi";
import { useHealthData } from "../../hooks/useDashboardData";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../KPICard";
import ChartBoxMetaPanel from "../ChartBoxMetaPanel";
import { useTheme } from "../../context/ThemeContext";
import { downloadRowsAsCSV } from "../../utils/download";
import { matchesSearch } from "../../utils/searchMatch";
import type { MinistryTab } from "../../types";
import {
  type ApiCategoryPayload,
  renderApiChart as renderApiChartShared,
  resolveChartStyle,
  shouldShowCategory,
  getNumericChartRows,
  ApiDataTable,
} from "../../utils/apiChartHelpers";

console.log(import.meta.env.VITE_API_URL);

type ChartFilter =
  | "all"
  | "kpi"
  | "line"
  | "bar"
  | "pie"
  | "progress"
  | "hbar"
  | "heatmap"
  | "treemap"
  | "table"
  | "combo"
  | "area";
type ViewMode = "chart" | "table";
type SectionId =
  | "overview"
  | "dailyPatients"
  | "capacity"
  | "disease"
  | "vaccination"
  | "lab"
  | "geo"
  | "monthly"
  | "staff"
  | "alerts"
  | "maternal"
  | "response";
type DivisionName =
  | "Dhaka"
  | "Chattogram"
  | "Rajshahi"
  | "Khulna"
  | "Sylhet"
  | "Barishal"
  | "Rangpur"
  | "Mymensingh";

interface TableColumn<T> {
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}


const divisionMapShapes: {
  division: DivisionName;
  path: string;
  labelX: number;
  labelY: number;
}[] = [
  {
    division: "Rangpur",
    path: "M84 48 L138 34 L178 52 L170 96 L136 118 L90 108 L70 76 Z",
    labelX: 124,
    labelY: 88,
  },
  {
    division: "Mymensingh",
    path: "M170 96 L226 92 L254 126 L236 172 L182 176 L154 142 Z",
    labelX: 203,
    labelY: 140,
  },
  {
    division: "Sylhet",
    path: "M254 126 L312 124 L334 162 L314 208 L254 212 L236 172 Z",
    labelX: 286,
    labelY: 170,
  },
  {
    division: "Rajshahi",
    path: "M70 110 L136 120 L154 142 L182 176 L170 220 L112 236 L74 216 L56 164 Z",
    labelX: 120,
    labelY: 180,
  },
  {
    division: "Dhaka",
    path: "M170 176 L236 172 L254 212 L226 250 L180 256 L158 226 Z",
    labelX: 207,
    labelY: 219,
  },
  {
    division: "Khulna",
    path: "M74 216 L112 236 L158 226 L180 256 L160 320 L132 362 L96 362 L62 312 L52 262 Z",
    labelX: 114,
    labelY: 300,
  },
  {
    division: "Barishal",
    path: "M180 256 L226 250 L236 286 L228 338 L194 370 L156 342 L160 320 Z",
    labelX: 196,
    labelY: 320,
  },
  {
    division: "Chattogram",
    path: "M236 286 L256 270 L290 286 L306 330 L318 384 L332 434 L318 486 L286 508 L266 478 L274 432 L258 386 L236 352 L228 338 Z",
    labelX: 286,
    labelY: 356,
  },
];

const PIE_COLORS = ["#476EAE", "#5F80BA", "#355D99", "#7B97C5", "#A7B9D9"];
const TAB_SEARCH_KEYWORDS = ["health", "health information", "health ministry"];
const TAB_ID: MinistryTab = "health";
const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Health System Overview Top KPIs",
  dailyPatients: "Daily Patient Counts",
  capacity: "Hospital Capacity Utilization",
  disease: "Disease Surveillance",
  vaccination: "Vaccination Progress",
  lab: "Lab Test Summary",
  geo: "Geo Insights",
  monthly: "Trends Over Months",
  staff: "Staff Distribution",
  alerts: "Alerts Incidents",
  maternal: "Maternal Child Indicators",
  response: "Emergency Response Trend",
};
const SECTION_SEARCH_KEYWORDS: Record<SectionId, string[]> = {
  overview: ["overview", "kpi", "health system"],
  dailyPatients: ["daily", "patient", "count"],
  capacity: ["capacity", "hospital", "utilization"],
  disease: ["disease", "surveillance"],
  vaccination: ["vaccination", "progress", "immunization"],
  lab: ["lab", "test", "summary"],
  geo: ["geo", "map", "division", "geographic"],
  monthly: ["monthly", "trend", "months"],
  staff: ["staff", "workforce", "distribution"],
  alerts: ["alert", "incident", "risk"],
  maternal: ["maternal", "child", "indicator"],
  response: ["response", "emergency", "trend"],
};

function SectionHeader({
  title,
  subtitle,
  sectionId,
  mode,
  onModeChange,
  onDownloadCsv,
}: {
  title: string;
  subtitle: string;
  sectionId: SectionId;
  mode: ViewMode;
  onModeChange: (id: SectionId, mode: ViewMode) => void;
  onDownloadCsv: (id: SectionId) => void;
}) {
  return (
    <div className="mb-4">
      <div className="space-y-1">
        <h3
          className="text-base md:text-lg font-semibold tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          {title}
        </h3>
        <p
          className="text-sm leading-5"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {subtitle}
        </p>
      </div>
      <div className="flex items-center mt-2 gap-2">
        <button
          onClick={() => onModeChange(sectionId, "chart")}
          className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
          style={{
            backgroundColor:
              mode === "chart"
                ? "rgba(148,163,184,0.24)"
                : "var(--color-surface-alt)",
            color: "var(--color-text)",
            borderColor:
              mode === "chart"
                ? "rgba(100,116,139,0.45)"
                : "var(--color-border)",
            boxShadow: mode === "chart" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            borderRadius: mode === "chart" ? "12px" : "8px",
            padding: mode === "chart" ? "0.75rem" : "0.6rem",
          }}
          title="Show chart"
          aria-label="Show chart"
        >
          <FiTrendingUp size={18} />
        </button>
        <button
          onClick={() => onModeChange(sectionId, "table")}
          className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
          style={{
            backgroundColor:
              mode === "table"
                ? "rgba(148,163,184,0.24)"
                : "var(--color-surface-alt)",
            color: "var(--color-text)",
            borderColor:
              mode === "table"
                ? "rgba(100,116,139,0.45)"
                : "var(--color-border)",
            boxShadow: mode === "table" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            borderRadius: mode === "table" ? "12px" : "8px",
            padding: mode === "table" ? "0.75rem" : "0.6rem",
          }}
          title="Show table"
          aria-label="Show table"
        >
          <FiTable size={18} />
        </button>
        <button
          onClick={() => onDownloadCsv(sectionId)}
          className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
          style={{
            backgroundColor: "var(--color-surface-alt)",
            color: "var(--color-text)",
            borderColor: "var(--color-border)",
            borderRadius: "8px",
            padding: "0.6rem",
          }}
          title="Download CSV"
          aria-label="Download CSV"
        >
          <FiDownload size={18} />
        </button>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title?: string; children: ReactNode }) {
  const safeTitle = title || "Chart";
  return (
    <ChartBoxMetaPanel
      tab={TAB_ID}
      panelId={safeTitle}
      defaultTitle={safeTitle}
    >
      {children}
    </ChartBoxMetaPanel>
  );
}

function DataTable<T>({
  columns,
  rows,
  rowKey,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
}) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      style={{ borderColor: "var(--color-border)" }}
    >
      <table className="w-full text-sm">
        <thead>
          <tr
            style={{
              borderBottom: "1px solid var(--color-border)",
              backgroundColor: "var(--color-surface-alt)",
            }}
          >
            {columns.map((column) => (
              <th
                key={column.header}
                className={`py-2.5 px-3 font-semibold ${column.align === "right" ? "text-right" : "text-left"}`}
                style={{ color: "var(--color-text-secondary)" }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={rowKey(row, index)}
              style={{
                borderBottom: "1px solid var(--color-border)",
                backgroundColor:
                  index % 2 === 0
                    ? "var(--color-surface)"
                    : "var(--color-surface-alt)",
              }}
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`py-2.5 px-3 ${column.align === "right" ? "text-right" : "text-left"}`}
                  style={{ color: "var(--color-text)" }}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function alertStatusStyles(status: "High" | "Medium" | "Low", isDark: boolean) {
  const baseBg = isDark ? "rgba(29,205,159," : "rgba(71,110,174,";
  const baseText = isDark ? "#7AF2D0" : "#355D99";
  if (status === "High") return { bg: `${baseBg}0.34)`, text: baseText };
  if (status === "Medium") return { bg: `${baseBg}0.24)`, text: baseText };
  return { bg: `${baseBg}0.16)`, text: baseText };
}


function WorkforceTreemapCell({
  isDark,
  fallbackFill,
  ...props
}: {
  isDark: boolean;
  fallbackFill: string;
  [key: string]: unknown;
}) {
  const {
    x = 0,
    y = 0,
    width = 0,
    height = 0,
    name,
    size,
    fill,
  } = props as {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    name?: string;
    size?: number;
    fill?: string;
  };

  if (width <= 0 || height <= 0) return null;

  const showLabel = width > 72 && height > 36;
  const showValue = width > 72 && height > 58;
  const textFill = isDark ? "#EAFDF7" : "#0F172A";

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={7}
        ry={7}
        fill={fill ?? fallbackFill}
        stroke={isDark ? "rgba(29,205,159,0.35)" : "rgba(71,110,174,0.25)"}
        strokeWidth={1.2}
      />
      {showLabel && (
        <text
          x={x + 8}
          y={y + 17}
          fill={textFill}
          fontSize={11}
          fontWeight={700}
        >
          {name}
        </text>
      )}
      {showValue && (
        <text
          x={x + 8}
          y={y + 34}
          fill={textFill}
          fontSize={10}
          fontWeight={600}
        >
          {typeof size === "number" ? size.toLocaleString() : ""}
        </text>
      )}
    </g>
  );
}

export default function HealthTabContent({
  sectionSearch = "",
}: {
  sectionSearch?: string;
}) {
  const { isDark } = useTheme();

  const [apiCategories, setApiCategories] = useState<ApiCategoryPayload[]>([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    kpiData,
    dailyPatients,
    hospitalCapacity,
    diseaseCases,
    vaccinationProgress,
    labTests,
    geoHealthData,
    monthlyTrends,
    staffDistribution,
    healthAlerts: alerts,
    maternalIndicators,
    responseTrends,
  } = useHealthData();
  const normalizedSectionSearch = sectionSearch.trim().toLowerCase();
  const [viewBySection, setViewBySection] = useState<
    Partial<Record<SectionId, ViewMode>>
  >({});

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
        if (!response.ok) {
          throw new Error(`API error ${response.status}`);
        }
        const payload = (await response.json()) as ApiCategoryPayload[];
        if (!ignore) {
          setApiCategories(payload || []);
        }
      } catch (err) {
        if (!ignore) {
          setApiError(
            err instanceof Error ? err.message : "Unable to load chart data",
          );
          setApiCategories([]);
        }
      } finally {
        if (!ignore) {
          setApiLoading(false);
        }
      }
    };
    void fetchChartData();
    return () => {
      ignore = true;
    };
  }, []);

  const textColor = isDark ? "#E2E8F0" : "#1E293B";
  const gridColor = isDark ? "#333333" : "#E2E8F0";
  const tabColor = isDark ? "#1DCD9F" : "#476EAE";
  const tabColorMuted = isDark ? "#169976" : "#355D99";
  const tabColorAlt = isDark ? "#34D9AE" : "#6C8DC2";
  const tabColorFaint = isDark
    ? "rgba(29,205,159,0.2)"
    : "rgba(71,110,174,0.2)";
  const pieColors = isDark
    ? ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61"]
    : PIE_COLORS;
  const tooltipStyle = {
    backgroundColor: isDark ? "#222" : "#fff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const dailyTrend = useMemo(
    () =>
      dailyPatients.map((item, index, arr) => {
        const rollingWindow = arr.slice(Math.max(0, index - 2), index + 1);
        const rollingAvg = Math.round(
          rollingWindow.reduce((sum, row) => sum + row.patients, 0) /
            rollingWindow.length,
        );
        const dayChange =
          index === 0 ? 0 : item.patients - arr[index - 1].patients;
        return { ...item, rollingAvg, dayChange };
      }),
    [],
  );
  const geoMaxPatients = Math.max(
    ...geoHealthData.map((item) => item.patientVolume),
    1,
  );
  const geoByDivision = useMemo(
    () => new Map(geoHealthData.map((item) => [item.division, item])),
    [],
  );
  const alertSummary = useMemo(() => {
    const high = alerts.filter((item) => item.status === "High").length;
    const medium = alerts.filter((item) => item.status === "Medium").length;
    const low = alerts.filter((item) => item.status === "Low").length;
    return [
      { status: "High", count: high },
      { status: "Medium", count: medium },
      { status: "Low", count: low },
    ];
  }, []);
  const workforceTreemapData = staffDistribution.map((row, idx) => ({
    name: row.category,
    size: row.count,
    fill: pieColors[idx % pieColors.length],
  }));

  const showSection = (types: ChartFilter[]) => {
    return types.includes("kpi");
  };
  const matchesSection = (id: SectionId) => {
    if (!normalizedSectionSearch) return true;
    const isTabLevelQuery = matchesSearch(
      normalizedSectionSearch,
      TAB_SEARCH_KEYWORDS,
      150,
    );
    if (isTabLevelQuery) return true;
    return matchesSearch(
      normalizedSectionSearch,
      [SECTION_TITLES[id], ...SECTION_SEARCH_KEYWORDS[id]],
      100,
    );
  };
  const sectionMode = (id: SectionId) => viewBySection[id] ?? "chart";
  const setSectionMode = (id: SectionId, mode: ViewMode) => {
    setViewBySection((prev) => ({ ...prev, [id]: mode }));
  };
  const handleDownloadCsv = (id: SectionId) => {
    const rowsBySection: Record<SectionId, unknown[]> = {
      overview: kpiData,
      dailyPatients: dailyTrend,
      capacity: hospitalCapacity,
      disease: diseaseCases,
      vaccination: vaccinationProgress,
      lab: labTests,
      geo: geoHealthData,
      monthly: monthlyTrends,
      staff: staffDistribution,
      alerts,
      maternal: maternalIndicators,
      response: responseTrends,
    };

    downloadRowsAsCSV(rowsBySection[id], `health-${id}`);
  };

  return (
    <div className="space-y-6">
      {matchesSection("overview") && showSection(["kpi"]) && (
        <section>
          <SectionHeader
            title="1. Health System Overview (Top KPIs)"
            subtitle="Core national performance indicators with quick status visibility."
            sectionId="overview"
            mode={sectionMode("overview")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("overview") === "chart" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {kpiData.map((kpi) => (
                <KPICard
                  key={kpi.title}
                  title={kpi.title}
                  value={kpi.value}
                  change={kpi.change}
                  icon={kpi.icon}
                  isPositive={kpi.isPositive ?? true}
                />
              ))}
            </div>
          ) : (
            <Panel title="Health KPI Data Table">
              <DataTable
                rows={kpiData}
                rowKey={(row) => row.title}
                columns={[
                  { header: "Metric", render: (row) => row.title },
                  {
                    header: "Value",
                    align: "right",
                    render: (row) =>
                      typeof row.value === "number"
                        ? row.value.toLocaleString()
                        : row.value,
                  },
                  { header: "Status", render: (row) => row.change },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {apiLoading && (
        <div
          className="rounded-xl border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-surface-alt)",
          }}
        >
          <p style={{ color: "var(--color-text)" }}>
            Loading health ministry chart data from API...
          </p>
        </div>
      )}

      {apiError && (
        <div
          className="rounded-xl border border-red-300 p-4"
          style={{
            backgroundColor: "rgba(248,113,113,0.08)",
            borderColor: "rgba(248,113,113,0.35)",
          }}
        >
          <p style={{ color: "#DC2626" }}>
            Unable to load API charts: {apiError}
          </p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div
          className="rounded-xl border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-surface-alt)",
          }}
        >
          <p style={{ color: "var(--color-text)" }}>
            No health ministry chart categories available from API yet.
          </p>
        </div>
      )}

      {!apiLoading &&
        !apiError &&
        apiCategories
          .filter((cat) => shouldShowCategory(normalizedSectionSearch, cat))
          .map((category) => {
            const catKey = category.category || "api-category";
            const catViewKey = `api-${catKey}` as SectionId;
            const catMode = viewBySection[catViewKey] ?? "chart";
            return (
            <section key={catKey}>
              <div className="mb-4">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-surface-alt)",
                  }}
                >
                  <h3
                    className="text-base font-semibold tracking-tight"
                    style={{ color: "var(--color-text)" }}
                  >
                    {category.category}
                  </h3>
                </div>
                <div className="flex items-center mt-2 gap-2">
                  <button
                    onClick={() => setSectionMode(catViewKey, "chart")}
                    className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
                    style={{
                      backgroundColor: catMode === "chart" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)",
                      color: "var(--color-text)",
                      borderColor: catMode === "chart" ? "rgba(100,116,139,0.45)" : "var(--color-border)",
                      boxShadow: catMode === "chart" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                      borderRadius: catMode === "chart" ? "12px" : "8px",
                      padding: catMode === "chart" ? "0.75rem" : "0.6rem",
                    }}
                    title="Show chart" aria-label="Show chart"
                  ><FiTrendingUp size={18} /></button>
                  <button
                    onClick={() => setSectionMode(catViewKey, "table")}
                    className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
                    style={{
                      backgroundColor: catMode === "table" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)",
                      color: "var(--color-text)",
                      borderColor: catMode === "table" ? "rgba(100,116,139,0.45)" : "var(--color-border)",
                      boxShadow: catMode === "table" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                      borderRadius: catMode === "table" ? "12px" : "8px",
                      padding: catMode === "table" ? "0.75rem" : "0.6rem",
                    }}
                    title="Show table" aria-label="Show table"
                  ><FiTable size={18} /></button>
                  <button
                    onClick={() => {
                      const allRows = category.charts.flatMap((c) => getNumericChartRows(c.data || []));
                      downloadRowsAsCSV(allRows, `health-${catKey}`);
                    }}
                    className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150"
                    style={{
                      backgroundColor: "var(--color-surface-alt)",
                      color: "var(--color-text)",
                      borderColor: "var(--color-border)",
                      borderRadius: "8px",
                      padding: "0.6rem",
                    }}
                    title="Download CSV" aria-label="Download CSV"
                  ><FiDownload size={18} /></button>
                </div>
              </div>
              {catMode === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {category.charts.map((chart, chartIdx) => {
                  const chartTitle = chart.title || chart.chartBoxInfo?.title || `Chart ${chartIdx + 1}`;
                  const chartStyle = resolveChartStyle(chart, chartIdx);
                  return (
                  <Panel
                    key={`${catKey}-${chartTitle}`}
                    title={chartTitle}
                  >
                    <div
                      className="mb-2 text-xs"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      <div>
                        <strong>Source:</strong>{" "}
                        {chart.chartBoxInfo?.dataSource || "Unknown"}
                      </div>
                      <div>
                        <strong>Note:</strong>{" "}
                        {chart.chartBoxInfo?.note || "N/A"}
                      </div>
                      <div>
                        <strong>Date:</strong>{" "}
                        {new Date(
                          chart.chartBoxInfo?.createdDate ||
                            chart.chartBoxInfo?.updatedDate ||
                            Date.now(),
                        ).toLocaleString()}
                      </div>
                    </div>
                    {renderApiChartShared(
                      chart,
                      chartStyle,
                      tabColor,
                      tabColorAlt,
                      tabColorMuted,
                      textColor,
                      gridColor,
                      tooltipStyle,
                    )}
                  </Panel>
                  );
                })}
              </div>
              ) : (
              <div className="space-y-4">
                {category.charts.map((chart, chartIdx) => {
                  const chartTitle = chart.title || chart.chartBoxInfo?.title || `Chart ${chartIdx + 1}`;
                  return (
                    <Panel key={`${catKey}-table-${chartTitle}`} title={`${chartTitle} (Table)`}>
                      <ApiDataTable rows={getNumericChartRows(chart.data || [])} />
                    </Panel>
                  );
                })}
              </div>
              )}
            </section>
            );
          })}

      {matchesSection("dailyPatients") && showSection(["line"]) && (
        <section>
          <SectionHeader
            title="2. Daily Patient Counts (Line Chart)"
            subtitle="Day-wise treated patients with rolling trend and peaks."
            sectionId="dailyPatients"
            mode={sectionMode("dailyPatients")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("dailyPatients") === "chart" ? (
            <Panel title="Daily Patient Trend">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="patients"
                    stroke={tabColor}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    name="Patients"
                  />
                  <Line
                    type="monotone"
                    dataKey="rollingAvg"
                    stroke={tabColorAlt}
                    strokeDasharray="5 3"
                    strokeWidth={2}
                    dot={false}
                    name="3-Day Avg"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Daily Patient Data Table">
              <DataTable
                rows={dailyTrend}
                rowKey={(row) => row.day}
                columns={[
                  { header: "Day", render: (row) => row.day },
                  {
                    header: "Patients",
                    align: "right",
                    render: (row) => row.patients.toLocaleString(),
                  },
                  {
                    header: "3-Day Avg",
                    align: "right",
                    render: (row) => row.rollingAvg.toLocaleString(),
                  },
                  {
                    header: "Day Change",
                    align: "right",
                    render: (row) => row.dayChange.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("capacity") && showSection(["bar"]) && (
        <section>
          <SectionHeader
            title="3. Hospital Capacity Utilization (Stacked Bar)"
            subtitle="Occupied vs free beds and utilization percentage by hospital type."
            sectionId="capacity"
            mode={sectionMode("capacity")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("capacity") === "chart" ? (
            <Panel title="Capacity Utilization by Hospital Type">
              <ResponsiveContainer width="100%" height={310}>
                <BarChart data={hospitalCapacity}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="type"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                  <Bar
                    dataKey="occupiedBeds"
                    stackId="a"
                    fill={tabColorMuted}
                    name="Occupied Beds"
                  />
                  <Bar
                    dataKey="freeBeds"
                    stackId="a"
                    fill={tabColor}
                    name="Free Beds"
                  >
                    <LabelList
                      dataKey="utilizationPercent"
                      position="top"
                      formatter={(value: number) => `${value}%`}
                      fill={textColor}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Capacity Data Table">
              <DataTable
                rows={hospitalCapacity}
                rowKey={(row) => row.type}
                columns={[
                  { header: "Hospital Type", render: (row) => row.type },
                  {
                    header: "Occupied Beds",
                    align: "right",
                    render: (row) => row.occupiedBeds.toLocaleString(),
                  },
                  {
                    header: "Free Beds",
                    align: "right",
                    render: (row) => row.freeBeds.toLocaleString(),
                  },
                  {
                    header: "Total Beds",
                    align: "right",
                    render: (row) => row.totalBeds.toLocaleString(),
                  },
                  {
                    header: "Utilization",
                    align: "right",
                    render: (row) => `${row.utilizationPercent}%`,
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("disease") && showSection(["pie", "bar"]) && (
        <section>
          <SectionHeader
            title="4. Disease Surveillance Dashboard"
            subtitle="Proportional and ranked view of top reported diseases."
            sectionId="disease"
            mode={sectionMode("disease")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("disease") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <Panel title="Disease Proportion (Pie)">
                <ResponsiveContainer width="100%" height={290}>
                  <PieChart>
                    <Pie
                      data={diseaseCases}
                      dataKey="cases"
                      nameKey="disease"
                      outerRadius={95}
                      label
                    >
                      {diseaseCases.map((row, idx) => (
                        <Cell
                          key={row.disease}
                          fill={pieColors[idx % pieColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: number) => value.toLocaleString()}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Panel>
              <Panel title="Disease Case Comparison (Bar)">
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart data={diseaseCases}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis
                      dataKey="disease"
                      tick={{ fill: textColor, fontSize: 10 }}
                      angle={-12}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: number) => value.toLocaleString()}
                    />
                    <Bar dataKey="cases" fill={tabColorAlt} />
                  </BarChart>
                </ResponsiveContainer>
              </Panel>
            </div>
          ) : (
            <Panel title="Disease Surveillance Data Table">
              <DataTable
                rows={diseaseCases}
                rowKey={(row) => row.disease}
                columns={[
                  { header: "Disease", render: (row) => row.disease },
                  {
                    header: "Cases",
                    align: "right",
                    render: (row) => row.cases.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("vaccination") && showSection(["progress"]) && (
        <section>
          <SectionHeader
            title="5. Vaccination Progress"
            subtitle="Target population vs vaccinated population by vaccine."
            sectionId="vaccination"
            mode={sectionMode("vaccination")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("vaccination") === "chart" ? (
            <Panel title="Vaccine Coverage Progress">
              <div className="space-y-3">
                {vaccinationProgress.map((item) => (
                  <div
                    key={item.vaccine}
                    className="rounded-xl border p-3"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface-alt)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "var(--color-text)" }}
                      >
                        {item.vaccine}
                      </p>
                      <p
                        className="text-xs font-semibold"
                        style={{ color: "var(--color-primary)" }}
                      >
                        {item.percent}%
                      </p>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{
                        backgroundColor: tabColorFaint,
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.percent}%`,
                          background: `linear-gradient(90deg, ${tabColorMuted}, ${tabColor})`,
                        }}
                      />
                    </div>
                    <p
                      className="text-xs mt-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      Vaccinated {(item.vaccinated / 1000000).toFixed(0)}M /
                      Target {(item.targetPopulation / 1000000).toFixed(0)}M
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          ) : (
            <Panel title="Vaccination Progress Data Table">
              <DataTable
                rows={vaccinationProgress}
                rowKey={(row) => row.vaccine}
                columns={[
                  { header: "Vaccine", render: (row) => row.vaccine },
                  {
                    header: "Target Population",
                    align: "right",
                    render: (row) => row.targetPopulation.toLocaleString(),
                  },
                  {
                    header: "Vaccinated",
                    align: "right",
                    render: (row) => row.vaccinated.toLocaleString(),
                  },
                  {
                    header: "Coverage",
                    align: "right",
                    render: (row) => `${row.percent}%`,
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("lab") && showSection(["hbar", "bar"]) && (
        <section>
          <SectionHeader
            title="6. Lab Test Summary (Horizontal Bar)"
            subtitle="Comparative daily volumes across major test types."
            sectionId="lab"
            mode={sectionMode("lab")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("lab") === "chart" ? (
            <Panel title="Tests Completed Today">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={labTests}
                  layout="vertical"
                  margin={{ left: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="testType"
                    tick={{ fill: textColor, fontSize: 11 }}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Bar
                    dataKey="testsToday"
                    fill={tabColor}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Lab Test Data Table">
              <DataTable
                rows={labTests}
                rowKey={(row) => row.testType}
                columns={[
                  { header: "Test Type", render: (row) => row.testType },
                  {
                    header: "Tests Today",
                    align: "right",
                    render: (row) => row.testsToday.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("geo") && showSection(["heatmap"]) && (
        <section>
          <SectionHeader
            title="7. Geo Insights (Heat Map)"
            subtitle="Patient volume, disease hotspots, and clinic density by division."
            sectionId="geo"
            mode={sectionMode("geo")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("geo") === "chart" ? (
            <Panel title="Bangladesh Division Health Heatmap">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-surface-alt)",
                  }}
                >
                  <svg
                    viewBox="0 0 360 520"
                    className="h-[360px] w-full"
                    role="img"
                    aria-label="Bangladesh health heat map by division"
                  >
                    {divisionMapShapes.map((shape) => {
                      const stats = geoByDivision.get(shape.division);
                      if (!stats) return null;
                      const intensity = Math.min(
                        stats.patientVolume / geoMaxPatients,
                        1,
                      );
                      const fill = isDark
                        ? `rgba(29,205,159,${(0.24 + intensity * 0.64).toFixed(2)})`
                        : `rgba(71,110,174,${(0.18 + intensity * 0.64).toFixed(2)})`;
                      const labelColor = isDark ? "#E2E8F0" : "#1E293B";

                      return (
                        <g key={shape.division}>
                          <path
                            d={shape.path}
                            fill={fill}
                            stroke={isDark ? "#C8FFF1" : "#ECF2FB"}
                            strokeWidth={1.7}
                          />
                          <text
                            x={shape.labelX}
                            y={shape.labelY}
                            textAnchor="middle"
                            fontSize={8}
                            fontWeight={700}
                            fill={labelColor}
                          >
                            {shape.division.toUpperCase()}
                          </text>
                          <text
                            x={shape.labelX}
                            y={shape.labelY + 12}
                            textAnchor="middle"
                            fontSize={10}
                            fontWeight={800}
                            fill={labelColor}
                          >
                            {Math.round(stats.patientVolume / 1000)}k
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {geoHealthData.map((item) => {
                    const intensity = Math.min(
                      item.patientVolume / geoMaxPatients,
                      1,
                    );
                    const bg = isDark
                      ? `rgba(16,185,129,${0.2 + intensity * 0.55})`
                      : `rgba(71,110,174,${0.12 + intensity * 0.45})`;
                    return (
                      <div
                        key={item.division}
                        className="rounded-xl p-3"
                        style={{ backgroundColor: bg }}
                      >
                        <p
                          className="text-xs font-medium"
                          style={{ color: "var(--color-text)" }}
                        >
                          {item.division}
                        </p>
                        <p
                          className="text-lg font-bold"
                          style={{ color: "var(--color-text)" }}
                        >
                          {item.patientVolume.toLocaleString()}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "var(--color-text-secondary)" }}
                        >
                          Hotspots: {item.diseaseHotspots} | Density:{" "}
                          {item.clinicDensity}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="Geo Insights Data Table">
              <DataTable
                rows={geoHealthData}
                rowKey={(row) => row.division}
                columns={[
                  { header: "Division", render: (row) => row.division },
                  {
                    header: "Patient Volume",
                    align: "right",
                    render: (row) => row.patientVolume.toLocaleString(),
                  },
                  {
                    header: "Disease Hotspots",
                    align: "right",
                    render: (row) => row.diseaseHotspots.toLocaleString(),
                  },
                  {
                    header: "Clinic Density",
                    align: "right",
                    render: (row) => row.clinicDensity.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("monthly") && showSection(["line"]) && (
        <section>
          <SectionHeader
            title="8. Trends Over Months (Multi-Series Line)"
            subtitle="Patients and vaccinations administered over recent months."
            sectionId="monthly"
            mode={sectionMode("monthly")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("monthly") === "chart" ? (
            <Panel title="Monthly Trends">
              <ResponsiveContainer width="100%" height={310}>
                <LineChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="patients"
                    stroke={tabColorAlt}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    name="Patients"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="vaccinationsAdministered"
                    stroke={tabColor}
                    strokeDasharray="6 4"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    name="Vaccinations"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Monthly Trend Data Table">
              <DataTable
                rows={monthlyTrends}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "Patients",
                    align: "right",
                    render: (row) => row.patients.toLocaleString(),
                  },
                  {
                    header: "Vaccinations",
                    align: "right",
                    render: (row) =>
                      row.vaccinationsAdministered.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("staff") && showSection(["treemap", "pie"]) && (
        <section>
          <SectionHeader
            title="9. Staff & Resource Distribution (Treemap)"
            subtitle="Relative share of healthcare workforce categories."
            sectionId="staff"
            mode={sectionMode("staff")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("staff") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <Panel title="Workforce Treemap">
                <div className="space-y-3">
                  <ResponsiveContainer width="100%" height={280}>
                    <Treemap
                      data={workforceTreemapData}
                      dataKey="size"
                      content={
                        <WorkforceTreemapCell
                          isDark={isDark}
                          fallbackFill={tabColor}
                        />
                      }
                    />
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-2">
                    {workforceTreemapData.map((item) => (
                      <div
                        key={item.name}
                        className="rounded-lg px-2.5 py-2 text-xs flex items-center justify-between"
                        style={{
                          backgroundColor: isDark
                            ? "rgba(29,205,159,0.16)"
                            : "rgba(71,110,174,0.12)",
                        }}
                      >
                        <span style={{ color: "var(--color-text)" }}>
                          {item.name}
                        </span>
                        <span
                          className="font-semibold"
                          style={{ color: "var(--color-text)" }}
                        >
                          {item.size.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>
              <Panel title="Workforce Share (Pie)">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={staffDistribution}
                      dataKey="count"
                      nameKey="category"
                      outerRadius={96}
                      label
                    >
                      {staffDistribution.map((item, idx) => (
                        <Cell
                          key={item.category}
                          fill={pieColors[idx % pieColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: number) => value.toLocaleString()}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Panel>
            </div>
          ) : (
            <Panel title="Staff Distribution Data Table">
              <DataTable
                rows={staffDistribution}
                rowKey={(row) => row.category}
                columns={[
                  { header: "Category", render: (row) => row.category },
                  {
                    header: "Count",
                    align: "right",
                    render: (row) => row.count.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("alerts") && showSection(["table", "bar"]) && (
        <section>
          <SectionHeader
            title="10. Alerts & Incident Reports"
            subtitle="Status distribution and district-level issue tracking."
            sectionId="alerts"
            mode={sectionMode("alerts")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("alerts") === "chart" ? (
            <Panel title="Incident Status Count">
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={alertSummary}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="status"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill={tabColorMuted}>
                    <Cell fill={tabColorMuted} />
                    <Cell fill={tabColorAlt} />
                    <Cell fill={tabColorAlt} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Incident Alert Data Table">
              <DataTable
                rows={alerts}
                rowKey={(row) => `${row.district}-${row.issue}`}
                columns={[
                  { header: "District", render: (row) => row.district },
                  { header: "Issue", render: (row) => row.issue },
                  {
                    header: "Reports",
                    align: "right",
                    render: (row) => row.reports.toLocaleString(),
                  },
                  {
                    header: "Status",
                    render: (row) => {
                      const style = alertStatusStyles(row.status, isDark);
                      return (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: style.bg,
                            color: style.text,
                          }}
                        >
                          <FiAlertCircle size={11} />
                          {row.status}
                        </span>
                      );
                    },
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("maternal") && showSection(["combo"]) && (
        <section>
          <SectionHeader
            title="11. Maternal & Child Indicators (Combo Chart)"
            subtitle="ANC, institutional delivery, and PNC coverage trend."
            sectionId="maternal"
            mode={sectionMode("maternal")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("maternal") === "chart" ? (
            <Panel title="Maternal Program Performance">
              <ResponsiveContainer width="100%" height={310}>
                <ComposedChart data={maternalIndicators}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    dataKey="ancCoverage"
                    fill={tabColor}
                    name="ANC Coverage %"
                  />
                  <Bar
                    dataKey="institutionalDelivery"
                    fill={tabColor}
                    name="Institutional Delivery %"
                  />
                  <Line
                    type="monotone"
                    dataKey="pncCoverage"
                    stroke={tabColorAlt}
                    strokeWidth={2.5}
                    name="PNC Coverage %"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Maternal Indicator Data Table">
              <DataTable
                rows={maternalIndicators}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "ANC Coverage",
                    align: "right",
                    render: (row) => `${row.ancCoverage}%`,
                  },
                  {
                    header: "Institutional Delivery",
                    align: "right",
                    render: (row) => `${row.institutionalDelivery}%`,
                  },
                  {
                    header: "PNC Coverage",
                    align: "right",
                    render: (row) => `${row.pncCoverage}%`,
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {matchesSection("response") && showSection(["area", "line"]) && (
        <section>
          <SectionHeader
            title="12. Emergency Response Trend (Area Chart)"
            subtitle="Average response time versus target service-level threshold."
            sectionId="response"
            mode={sectionMode("response")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("response") === "chart" ? (
            <Panel title="Emergency Response SLA">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={responseTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="avgResponseMinutes"
                    stroke={tabColorMuted}
                    fill={tabColorFaint}
                    fillOpacity={0.45}
                    name="Avg Response (min)"
                  />
                  <Line
                    type="monotone"
                    dataKey="targetMinutes"
                    stroke={tabColor}
                    strokeDasharray="4 3"
                    name="Target (min)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Emergency Response Data Table">
              <DataTable
                rows={responseTrends}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "Avg Response (min)",
                    align: "right",
                    render: (row) => row.avgResponseMinutes.toLocaleString(),
                  },
                  {
                    header: "Target (min)",
                    align: "right",
                    render: (row) => row.targetMinutes.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      <div
        className="rounded-2xl border p-4"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-1"
          style={{ color: "var(--color-primary)" }}
        >
          How To Use
        </p>
        <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
          Each section defaults to chart view. Click the table icon in the
          section header to switch that section into a data table.
        </p>
      </div>
    </div>
  );
}
