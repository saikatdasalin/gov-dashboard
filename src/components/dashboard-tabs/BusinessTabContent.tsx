import { useEffect, useMemo, useState, type ReactNode } from "react";

import { FiDownload, FiTable, FiTrendingUp } from "react-icons/fi";
import { useBusinessData } from "../../hooks/useDashboardData";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../KPICard";
import ChartBoxMetaPanel from "../ChartBoxMetaPanel";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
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

type ChartFilter =
  | "all"
  | "kpi"
  | "line"
  | "pie"
  | "bar"
  | "table"
  | "stacked"
  | "heatmap"
  | "area"
  | "donut"
  | "sparkline";
type ViewMode = "chart" | "table";
type SectionId =
  | "overview"
  | "tradeTrend"
  | "composition"
  | "destinations"
  | "balance"
  | "registrations"
  | "geo"
  | "fdi"
  | "enterprise"
  | "growth"
  | "imports"
  | "commodity"
  | "logistics";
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

const PIE_COLORS = [
  "#476EAE",
  "#5F80BA",
  "#355D99",
  "#7B97C5",
  "#A7B9D9",
  "#CFDAEC",
];
const TAB_SEARCH_KEYWORDS = [
  "business",
  "business information",
  "business ministry",
];
const TAB_ID: MinistryTab = "business";
const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Top KPIs",
  tradeTrend: "Trade Volume Trend",
  composition: "Export Composition by Sector",
  destinations: "Top Export Destinations",
  balance: "Trade Balance Country",
  registrations: "Business Registrations by Sector",
  geo: "Geographical Business Density",
  fdi: "FDI Inflows Trend",
  enterprise: "SME vs Large Enterprise Share",
  growth: "Monthly Export Growth",
  imports: "Import Composition by Category",
  commodity: "Commodity Price Monitoring",
  logistics: "Port Customs Performance",
};
const SECTION_SEARCH_KEYWORDS: Record<SectionId, string[]> = {
  overview: ["overview", "kpi", "top"],
  tradeTrend: ["trade", "volume", "trend"],
  composition: ["composition", "export", "sector"],
  destinations: ["destination", "top export", "country"],
  balance: ["balance", "surplus", "deficit"],
  registrations: ["registration", "sector", "business"],
  geo: ["geo", "geographical", "density", "map"],
  fdi: ["fdi", "investment", "inflow"],
  enterprise: ["enterprise", "sme", "large"],
  growth: ["growth", "monthly export"],
  imports: ["import", "category", "composition"],
  commodity: ["commodity", "price", "monitoring"],
  logistics: ["logistics", "port", "customs", "performance"],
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
  const { t } = useLanguage();
  return (
    <div className="mb-4">
      <div className="space-y-1">
        <h3
          className="text-base md:text-lg font-semibold tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          {t(title)}
        </h3>
        <p
          className="text-sm leading-5"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {t(subtitle)}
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
          title={t("Show chart")}
          aria-label={t("Show chart")}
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
          title={t("Show table")}
          aria-label={t("Show table")}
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
          title={t("Download CSV")}
          aria-label={t("Download CSV")}
        >
          <FiDownload size={18} />
        </button>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ChartBoxMetaPanel tab={TAB_ID} panelId={title} defaultTitle={title}>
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
  const { t } = useLanguage();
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
                key={t(column.header)}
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

export default function BusinessTabContent({
  sectionSearch = "",
}: {
  sectionSearch?: string;
}) {
  const { isDark } = useTheme();

  const {
    kpiData,
    tradeVolume,
    exportComposition,
    exportDestinations,
    tradeBalanceRows,
    registrationsBySector,
    businessDensity,
    fdiTrend,
    enterpriseShare,
    monthlyExportGrowth,
    importComposition,
    commodityPriceTrend,
    logisticsPerformance,
  } = useBusinessData();
  const normalizedSectionSearch = sectionSearch.trim().toLowerCase();
  const [viewBySection, setViewBySection] = useState<
    Partial<Record<SectionId, ViewMode>>
  >({});

  const [apiCategories, setApiCategories] = useState<ApiCategoryPayload[]>([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const fetchChartData = async () => {
      setApiLoading(true);
      setApiError(null);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/business_ministry/chartData`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(`API error ${response.status}`);
        const payload = (await response.json()) as ApiCategoryPayload[];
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
  const tabColor = isDark ? "#1DCD9F" : "#476EAE";
  const tabColorMuted = isDark ? "#169976" : "#355D99";
  const tabColorAlt = isDark ? "#34D9AE" : "#6C8DC2";
  const tabColorFaint = isDark
    ? "rgba(29,205,159,0.2)"
    : "rgba(71,110,174,0.2)";
  const pieColors = isDark
    ? ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61", "#A1F8DE"]
    : PIE_COLORS;
  const tooltipStyle = {
    backgroundColor: isDark ? "#222" : "#fff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const totalComposition = useMemo(
    () => exportComposition.reduce((sum, row) => sum + row.value, 0),
    [],
  );
  const totalImports = useMemo(
    () => importComposition.reduce((sum, row) => sum + row.value, 0),
    [],
  );
  const tradeBalanceChart = useMemo(
    () =>
      tradeBalanceRows.map((row) => ({
        ...row,
        status: row.balance >= 0 ? "Surplus" : "Deficit",
      })),
    [],
  );
  const businessMax = Math.max(
    ...businessDensity.map((row) => row.registeredBusinesses),
    1,
  );
  const geoByDivision = useMemo(
    () => new Map(businessDensity.map((row) => [row.division, row])),
    [],
  );
  const totalBusinessCount = useMemo(
    () =>
      businessDensity.reduce((sum, row) => sum + row.registeredBusinesses, 0),
    [],
  );

  const showChart = (_types: ChartFilter[]) => true;
  const showSection = (id: SectionId) => {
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
      tradeTrend: tradeVolume,
      composition: exportComposition,
      destinations: exportDestinations,
      balance: tradeBalanceRows,
      registrations: registrationsBySector,
      geo: businessDensity,
      fdi: fdiTrend,
      enterprise: enterpriseShare,
      growth: monthlyExportGrowth,
      imports: importComposition,
      commodity: commodityPriceTrend,
      logistics: logisticsPerformance,
    };

    downloadRowsAsCSV(rowsBySection[id], `business-${id}`);
  };

  return (
    <div className="space-y-6">

      {showSection("overview") && showChart(["kpi"]) && (
        <section>
          <SectionHeader
            title="1. Top KPIs (Key Performance Indicators)"
            subtitle="Business registration, trade values, investment, and SME share."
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
            <Panel title="KPI Data Table">
              <DataTable
                rows={kpiData}
                rowKey={(row) => row.title}
                columns={[
                  { header: "Metric", render: (row) => row.title },
                  {
                    header: "Value",
                    align: "right",
                    render: (row) => row.value,
                  },
                  { header: "Context", render: (row) => row.change },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("tradeTrend") && showChart(["line"]) && (
        <section>
          <SectionHeader
            title="2. Trade Volume Trend (Line Chart)"
            subtitle="Quarterly exports and imports with Q3 export peak highlight."
            sectionId="tradeTrend"
            mode={sectionMode("tradeTrend")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("tradeTrend") === "chart" ? (
            <Panel title="Quarterly Exports vs Imports (B USD)">
              <ResponsiveContainer width="100%" height={310}>
                <LineChart data={tradeVolume}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="quarter"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toFixed(1)} B USD`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="exports"
                    stroke={tabColor}
                    strokeWidth={2.8}
                    name="Exports"
                    dot={(props) => {
                      const { cx, cy, payload } = props as {
                        cx: number;
                        cy: number;
                        payload: { quarter: string };
                      };
                      const isPeak = payload.quarter === "Q3";
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isPeak ? 6 : 3.5}
                          fill={isPeak ? tabColorAlt : tabColor}
                          stroke="#FFFFFF"
                          strokeWidth={1.4}
                        />
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="imports"
                    stroke={tabColorMuted}
                    strokeDasharray="6 4"
                    strokeWidth={2.8}
                    name="Imports"
                    dot={{ r: 3.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Trade Volume Data Table">
              <DataTable
                rows={tradeVolume}
                rowKey={(row) => row.quarter}
                columns={[
                  { header: "Quarter", render: (row) => row.quarter },
                  {
                    header: "Exports (B USD)",
                    align: "right",
                    render: (row) => row.exports.toFixed(1),
                  },
                  {
                    header: "Imports (B USD)",
                    align: "right",
                    render: (row) => row.imports.toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("composition") && showChart(["pie"]) && (
        <section>
          <SectionHeader
            title="3. Export Composition by Sector (Pie Chart)"
            subtitle="Sector-wise share of Bangladesh export composition."
            sectionId="composition"
            mode={sectionMode("composition")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("composition") === "chart" ? (
            <Panel title="Sector Share in Total Exports">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                  <Pie
                    data={exportComposition}
                    dataKey="value"
                    nameKey="sector"
                    outerRadius={90}
                    label={({ value }) =>
                      `${((value / totalComposition) * 100).toFixed(1)}%`
                    }
                  >
                    {exportComposition.map((row, idx) => (
                      <Cell
                        key={row.sector}
                        fill={pieColors[idx % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number, _name, props) => {
                      const share = ((value / totalComposition) * 100).toFixed(
                        1,
                      );
                      const payload = props.payload as { sector: string };
                      return [
                        `${value.toFixed(1)} B USD (${share}%)`,
                        payload.sector,
                      ];
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Export Composition Data Table">
              <DataTable
                rows={exportComposition}
                rowKey={(row) => row.sector}
                columns={[
                  { header: "Sector", render: (row) => row.sector },
                  {
                    header: "Export Value (B USD)",
                    align: "right",
                    render: (row) => row.value.toFixed(1),
                  },
                  {
                    header: "Share (%)",
                    align: "right",
                    render: (row) =>
                      ((row.value / totalComposition) * 100).toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("destinations") && showChart(["bar"]) && (
        <section>
          <SectionHeader
            title="4. Top Export Destinations (Bar Chart)"
            subtitle="Highest export destinations ranked from highest to lowest."
            sectionId="destinations"
            mode={sectionMode("destinations")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("destinations") === "chart" ? (
            <Panel title="Exports by Destination Country (B USD)">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={exportDestinations} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="country"
                    tick={{ fill: textColor, fontSize: 11 }}
                    width={86}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toFixed(1)} B USD`}
                  />
                  <Bar
                    dataKey="exports"
                    fill={tabColor}
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Top Destinations Data Table">
              <DataTable
                rows={exportDestinations}
                rowKey={(row) => row.country}
                columns={[
                  { header: "Country", render: (row) => row.country },
                  {
                    header: "Exports (B USD)",
                    align: "right",
                    render: (row) => row.exports.toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("balance") && showChart(["table", "bar"]) && (
        <section>
          <SectionHeader
            title="5. Trade Balance (Country)"
            subtitle="Country-wise export-import balance with conditional indicators."
            sectionId="balance"
            mode={sectionMode("balance")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("balance") === "chart" ? (
            <Panel title="Trade Balance by Country (B USD)">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={tradeBalanceChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="country"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toFixed(1)} B USD`}
                  />
                  <Bar dataKey="balance" radius={[6, 6, 0, 0]}>
                    {tradeBalanceChart.map((row) => (
                      <Cell
                        key={row.country}
                        fill={row.balance >= 0 ? tabColor : tabColorMuted}
                      />
                    ))}
                    <LabelList
                      dataKey="balance"
                      position="top"
                      formatter={(value: number) =>
                        value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)
                      }
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Trade Balance Data Table">
              <DataTable
                rows={tradeBalanceRows}
                rowKey={(row) => row.country}
                columns={[
                  { header: "Country", render: (row) => row.country },
                  {
                    header: "Exports (B USD)",
                    align: "right",
                    render: (row) => row.exports.toFixed(1),
                  },
                  {
                    header: "Imports (B USD)",
                    align: "right",
                    render: (row) => row.imports.toFixed(1),
                  },
                  {
                    header: "Trade Balance",
                    align: "right",
                    render: (row) => (
                      <span
                        className="inline-flex rounded-md px-2 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor:
                            row.balance >= 0
                              ? isDark
                                ? "rgba(29,205,159,0.22)"
                                : "rgba(71,110,174,0.2)"
                              : isDark
                                ? "rgba(22,153,118,0.3)"
                                : "rgba(53,93,153,0.24)",
                          color: row.balance >= 0 ? tabColor : tabColorMuted,
                        }}
                      >
                        {row.balance > 0
                          ? `+${row.balance.toFixed(1)} B`
                          : `${row.balance.toFixed(1)} B`}
                      </span>
                    ),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("registrations") && showChart(["stacked", "bar"]) && (
        <section>
          <SectionHeader
            title="6. Business Registrations by Sector (Stacked Column)"
            subtitle="Sector-wise registration totals by year (2022-2024)."
            sectionId="registrations"
            mode={sectionMode("registrations")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("registrations") === "chart" ? (
            <Panel title="Registrations by Sector and Year">
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={registrationsBySector}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="sector"
                    tick={{ fill: textColor, fontSize: 10 }}
                    angle={-15}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                  <Bar
                    dataKey="y2022"
                    stackId="a"
                    fill={tabColor}
                    name="2022"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="y2023"
                    stackId="a"
                    fill={tabColorMuted}
                    name="2023"
                  />
                  <Bar
                    dataKey="y2024"
                    stackId="a"
                    fill={tabColorAlt}
                    name="2024"
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Registrations Data Table">
              <DataTable
                rows={registrationsBySector}
                rowKey={(row) => row.sector}
                columns={[
                  { header: "Sector", render: (row) => row.sector },
                  {
                    header: "2022",
                    align: "right",
                    render: (row) => row.y2022.toLocaleString(),
                  },
                  {
                    header: "2023",
                    align: "right",
                    render: (row) => row.y2023.toLocaleString(),
                  },
                  {
                    header: "2024",
                    align: "right",
                    render: (row) => row.y2024.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("geo") && showChart(["heatmap"]) && (
        <section>
          <SectionHeader
            title="7. Geographical Business Density (Heatmap)"
            subtitle="Bangladesh map view of registered business concentration by division."
            sectionId="geo"
            mode={sectionMode("geo")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("geo") === "chart" ? (
            <Panel title="Bangladesh Business Density Heatmap">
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
                    aria-label="Bangladesh business density heat map by division"
                  >
                    {divisionMapShapes.map((shape) => {
                      const stats = geoByDivision.get(shape.division);
                      const intensity = stats
                        ? Math.min(stats.registeredBusinesses / businessMax, 1)
                        : 0.05;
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
                            {stats
                              ? `${Math.round(stats.registeredBusinesses / 1000)}k`
                              : "N/A"}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {businessDensity.map((item) => {
                    const intensity = Math.min(
                      item.registeredBusinesses / businessMax,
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
                          {item.displayName}
                        </p>
                        <p
                          className="text-lg font-bold"
                          style={{ color: "var(--color-text)" }}
                        >
                          {item.registeredBusinesses.toLocaleString()}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "var(--color-text-secondary)" }}
                        >
                          Share:{" "}
                          {(
                            (item.registeredBusinesses / totalBusinessCount) *
                            100
                          ).toFixed(1)}
                          %
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="Geographical Density Data Table">
              <DataTable
                rows={businessDensity}
                rowKey={(row) => row.division}
                columns={[
                  { header: "Region", render: (row) => row.displayName },
                  {
                    header: "Registered Businesses",
                    align: "right",
                    render: (row) => row.registeredBusinesses.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("fdi") && showChart(["area"]) && (
        <section>
          <SectionHeader
            title="8. FDI Inflows Trend (Area Chart)"
            subtitle="Year-wise FDI inflow movement in Bangladesh."
            sectionId="fdi"
            mode={sectionMode("fdi")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("fdi") === "chart" ? (
            <Panel title="FDI Inflows (B USD)">
              <ResponsiveContainer width="100%" height={310}>
                <AreaChart data={fdiTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toFixed(1)} B USD`}
                  />
                  <Area
                    type="monotone"
                    dataKey="fdi"
                    stroke={tabColor}
                    fill={tabColor}
                    fillOpacity={0.28}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="FDI Inflow Data Table">
              <DataTable
                rows={fdiTrend}
                rowKey={(row) => row.year}
                columns={[
                  { header: "Year", render: (row) => row.year },
                  {
                    header: "FDI (B USD)",
                    align: "right",
                    render: (row) => row.fdi.toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("enterprise") && showChart(["donut", "pie"]) && (
        <section>
          <SectionHeader
            title="9. SME vs Large Enterprise Share (Donut Chart)"
            subtitle="Business ecosystem mix between SME and large enterprises."
            sectionId="enterprise"
            mode={sectionMode("enterprise")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("enterprise") === "chart" ? (
            <Panel title="Enterprise Share">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                  <Pie
                    data={enterpriseShare}
                    dataKey="percent"
                    nameKey="type"
                    innerRadius={60}
                    outerRadius={90}
                    label
                  >
                    <Cell fill={tabColor} />
                    <Cell fill={tabColorMuted} />
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value}%`}
                  />
                  <Legend />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={textColor}
                    fontSize={14}
                    fontWeight={700}
                  >
                    SME 78%
                  </text>
                </PieChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Enterprise Share Data Table">
              <DataTable
                rows={enterpriseShare}
                rowKey={(row) => row.type}
                columns={[
                  { header: "Enterprise Type", render: (row) => row.type },
                  {
                    header: "Share (%)",
                    align: "right",
                    render: (row) => row.percent.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("growth") && showChart(["sparkline", "line"]) && (
        <section>
          <SectionHeader
            title="10. Monthly Export Growth (Sparkline)"
            subtitle="Short-term export growth momentum by month."
            sectionId="growth"
            mode={sectionMode("growth")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("growth") === "chart" ? (
            <Panel title="Monthly Export Growth (%)">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={monthlyExportGrowth}
                  margin={{ top: 10, right: 12, left: 12, bottom: 10 }}
                >
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toFixed(1)}%`}
                  />
                  <Line
                    type="monotone"
                    dataKey="growth"
                    stroke={tabColor}
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                </LineChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Monthly Export Growth Data Table">
              <DataTable
                rows={monthlyExportGrowth}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "Growth (%)",
                    align: "right",
                    render: (row) => row.growth.toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("imports") && (showChart(["pie"]) || showChart(["bar"])) && (
        <section>
          <SectionHeader
            title="11. Import Composition by Category"
            subtitle="Category-wise import basket breakdown with value and percentage share."
            sectionId="imports"
            mode={sectionMode("imports")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("imports") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {showChart(["pie"]) && (
                <Panel title="Import Share by Category (Pie)">
                  <ResponsiveContainer width="100%" height={310}>
                    <PieChart
                      margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                    >
                      <Pie
                        data={importComposition}
                        dataKey="value"
                        nameKey="category"
                        outerRadius={90}
                        label={({ value }) =>
                          `${((value / totalImports) * 100).toFixed(1)}%`
                        }
                      >
                        {importComposition.map((row, idx) => (
                          <Cell
                            key={row.category}
                            fill={pieColors[idx % pieColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value: number) =>
                          `${value.toFixed(1)} B USD`
                        }
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Panel>
              )}
              {showChart(["bar"]) && (
                <Panel title="Import Value by Category (Bar)">
                  <ResponsiveContainer width="100%" height={310}>
                    <BarChart data={importComposition}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis
                        dataKey="category"
                        tick={{ fill: textColor, fontSize: 10 }}
                        angle={-15}
                        textAnchor="end"
                        height={70}
                      />
                      <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value: number) =>
                          `${value.toFixed(1)} B USD`
                        }
                      />
                      <Bar
                        dataKey="value"
                        fill={tabColor}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Panel>
              )}
            </div>
          ) : (
            <Panel title="Import Composition Data Table">
              <DataTable
                rows={importComposition}
                rowKey={(row) => row.category}
                columns={[
                  { header: "Category", render: (row) => row.category },
                  {
                    header: "Import Value (B USD)",
                    align: "right",
                    render: (row) => row.value.toFixed(1),
                  },
                  {
                    header: "Share (%)",
                    align: "right",
                    render: (row) =>
                      ((row.value / totalImports) * 100).toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("commodity") &&
        (showChart(["line"]) || showChart(["area"])) && (
          <section>
            <SectionHeader
              title="12. Commodity Price Monitoring"
              subtitle="Monthly domestic market trends for rice, wheat, and edible oil."
              sectionId="commodity"
              mode={sectionMode("commodity")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("commodity") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["line"]) && (
                  <Panel title="Commodity Price Trend (Line)">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={commodityPriceTrend}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: textColor, fontSize: 11 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="rice"
                          stroke={tabColor}
                          strokeWidth={2.3}
                          name="Rice (Tk/kg)"
                          dot={{ r: 3.5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="wheat"
                          stroke={tabColorAlt}
                          strokeWidth={2.3}
                          name="Wheat (Tk/kg)"
                          dot={{ r: 3.5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="edibleOil"
                          stroke={tabColor}
                          strokeWidth={2.3}
                          name="Edible Oil (Tk/l)"
                          dot={{ r: 3.5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["area"]) && (
                  <Panel title="Edible Oil Volatility (Area)">
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={commodityPriceTrend}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: textColor, fontSize: 11 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value: number) => `${value} Tk/l`}
                        />
                        <Area
                          type="monotone"
                          dataKey="edibleOil"
                          stroke={tabColor}
                          fill={tabColorFaint}
                          fillOpacity={0.35}
                          name="Edible Oil"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Commodity Price Data Table">
                <DataTable
                  rows={commodityPriceTrend}
                  rowKey={(row) => row.month}
                  columns={[
                    { header: "Month", render: (row) => row.month },
                    {
                      header: "Rice (Tk/kg)",
                      align: "right",
                      render: (row) => row.rice.toLocaleString(),
                    },
                    {
                      header: "Wheat (Tk/kg)",
                      align: "right",
                      render: (row) => row.wheat.toLocaleString(),
                    },
                    {
                      header: "Edible Oil (Tk/l)",
                      align: "right",
                      render: (row) => row.edibleOil.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("logistics") &&
        (showChart(["bar"]) || showChart(["line"])) && (
          <section>
            <SectionHeader
              title="13. Port & Customs Performance"
              subtitle="Container throughput and customs clearance time across major gateways."
              sectionId="logistics"
              mode={sectionMode("logistics")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("logistics") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["bar"]) && (
                  <Panel title="Container Throughput (k TEU)">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={logisticsPerformance}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="port"
                          tick={{ fill: textColor, fontSize: 10 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value: number) =>
                            `${value.toLocaleString()} k TEU`
                          }
                        />
                        <Bar
                          dataKey="containerKteu"
                          fill={tabColor}
                          radius={[6, 6, 0, 0]}
                          name="Container Throughput"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["line"]) && (
                  <Panel title="Average Customs Clearance Time (Hours)">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={logisticsPerformance}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="port"
                          tick={{ fill: textColor, fontSize: 10 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value: number) => `${value} hrs`}
                        />
                        <Line
                          type="monotone"
                          dataKey="clearanceHours"
                          stroke={tabColorAlt}
                          strokeWidth={2.8}
                          dot={{ r: 4 }}
                          name="Clearance Time"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Logistics Performance Data Table">
                <DataTable
                  rows={logisticsPerformance}
                  rowKey={(row) => row.port}
                  columns={[
                    { header: "Port", render: (row) => row.port },
                    {
                      header: "Container Throughput (k TEU)",
                      align: "right",
                      render: (row) => row.containerKteu.toLocaleString(),
                    },
                    {
                      header: "Clearance Time (Hours)",
                      align: "right",
                      render: (row) => row.clearanceHours.toLocaleString(),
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

      {apiLoading && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>Loading business ministry chart data from API...</p>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-300 p-4" style={{ backgroundColor: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
          <p style={{ color: "#DC2626" }}>Unable to load API charts: {apiError}</p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>No business ministry chart categories available from API yet.</p>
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
                <div className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
                  <h3 className="text-base font-semibold tracking-tight" style={{ color: "var(--color-text)" }}>{category.category}</h3>
                </div>
                <div className="flex items-center mt-2 gap-2">
                  <button onClick={() => setSectionMode(catViewKey, "chart")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "chart" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "chart" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "chart" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "chart" ? "12px" : "8px", padding: catMode === "chart" ? "0.75rem" : "0.6rem" }} title="Show chart" aria-label="Show chart"><FiTrendingUp size={18} /></button>
                  <button onClick={() => setSectionMode(catViewKey, "table")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "table" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "table" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "table" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "table" ? "12px" : "8px", padding: catMode === "table" ? "0.75rem" : "0.6rem" }} title="Show table" aria-label="Show table"><FiTable size={18} /></button>
                  <button onClick={() => { const allRows = category.charts.flatMap((c) => getNumericChartRows(c.data || [])); downloadRowsAsCSV(allRows, `business-${catKey}`); }} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: "var(--color-surface-alt)", color: "var(--color-text)", borderColor: "var(--color-border)", borderRadius: "8px", padding: "0.6rem" }} title="Download CSV" aria-label="Download CSV"><FiDownload size={18} /></button>
                </div>
              </div>
              {catMode === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {category.charts.map((chart, chartIdx) => {
                  const chartTitle = chart.title || chart.chartBoxInfo?.title || `Chart ${chartIdx + 1}`;
                  const chartStyle = resolveChartStyle(chart, chartIdx);
                  return (
                  <Panel key={`${catKey}-${chartTitle}`} title={chartTitle}>
                    <div className="mb-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                      <div><strong>Source:</strong> {chart.chartBoxInfo?.dataSource || "Unknown"}</div>
                      <div><strong>Note:</strong> {chart.chartBoxInfo?.note || "N/A"}</div>
                      <div><strong>Date:</strong> {new Date(chart.chartBoxInfo?.createdDate || chart.chartBoxInfo?.updatedDate || Date.now()).toLocaleString()}</div>
                    </div>
                    {renderApiChartShared(chart, chartStyle, tabColor, tabColorAlt, tabColorMuted, textColor, gridColor, tooltipStyle)}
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
    </div>
  );
}

