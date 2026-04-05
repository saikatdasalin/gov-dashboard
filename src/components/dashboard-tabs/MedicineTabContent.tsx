import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FiDownload, FiTable, FiTrendingUp } from "react-icons/fi";
import { type PharmaCompany } from "../../data/medicineData";
import { useMedicineData } from "../../hooks/useDashboardData";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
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
  | "hbar"
  | "stacked"
  | "table"
  | "pie"
  | "combo"
  | "heatmap";
type ViewMode = "chart" | "table";
type SectionId =
  | "overview"
  | "supplyDemand"
  | "topDemand"
  | "production"
  | "availability"
  | "quality"
  | "trade"
  | "price"
  | "access"
  | "registry"
  | "inspection"
  | "coldChain";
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

type CompanySortKey = keyof PharmaCompany;
type SortDirection = "asc" | "desc";



const SAFE_SUPPLY_THRESHOLD = 1500000;
const TAB_SEARCH_KEYWORDS = [
  "medicine",
  "medicine information",
  "pharma",
  "drug",
  "medicine ministry",
];
const TAB_ID: MinistryTab = "medicine";
const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Top Health Medicine KPIs",
  supplyDemand: "Medicine Supply Demand Trends",
  topDemand: "Top Medicines by Demand",
  production: "Pharmaceutical Production Breakdown",
  availability: "Medicine Availability by Region",
  quality: "Drug Safety Quality Issues",
  trade: "Medicine Imports Exports",
  price: "Medicine Price Trends",
  access: "Geo Access Index",
  registry: "Pharma Company Registry",
  inspection: "Regulatory Inspections Compliance",
  coldChain: "Cold Chain Monitoring",
};
const SECTION_SEARCH_KEYWORDS: Record<SectionId, string[]> = {
  overview: ["overview", "kpi", "top"],
  supplyDemand: ["supply", "demand", "trend"],
  topDemand: ["top demand", "top medicines"],
  production: ["production", "breakdown", "pharmaceutical"],
  availability: ["availability", "region", "stock"],
  quality: ["quality", "safety", "drug issue"],
  trade: ["trade", "import", "export"],
  price: ["price", "trend", "cost"],
  access: ["access", "geo", "map", "index"],
  registry: ["registry", "company", "pharma"],
  inspection: ["inspection", "compliance", "regulatory"],
  coldChain: ["cold chain", "temperature", "monitoring"],
};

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

function availabilityStatus(
  criticalStockOut: number,
  daysOfSupply: number,
  isDark: boolean,
) {
  const baseBg = isDark ? "rgba(29,205,159," : "rgba(71,110,174,";
  const baseText = isDark ? "#7AF2D0" : "#355D99";
  if (criticalStockOut >= 4 || daysOfSupply <= 8) {
    return { text: "High Risk", bg: `${baseBg}0.34)`, color: baseText };
  }
  if (criticalStockOut >= 2 || daysOfSupply <= 12) {
    return {
      text: "Medium Risk",
      bg: `${baseBg}0.24)`,
      color: baseText,
    };
  }
  return { text: "Stable", bg: `${baseBg}0.16)`, color: baseText };
}

function accessColor(score: number, isDark: boolean) {
  const alpha = (0.16 + (score / 100) * 0.6).toFixed(2);
  return isDark ? `rgba(29,205,159,${alpha})` : `rgba(71,110,174,${alpha})`;
}

export default function MedicineTabContent({
  sectionSearch = "",
}: {
  sectionSearch?: string;
}) {
  const { isDark } = useTheme();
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
          `${import.meta.env.VITE_API_URL}/medicine_ministry/chartData`,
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

  const [companySort, setCompanySort] = useState<{
    key: CompanySortKey;
    direction: SortDirection;
  }>({ key: "activeLicenses", direction: "desc" });

  const textColor = isDark ? "#E2E8F0" : "#1E293B";
  const gridColor = isDark ? "#333333" : "#E2E8F0";
  const tabColor = isDark ? "#1DCD9F" : "#476EAE";
  const tabColorMuted = isDark ? "#169976" : "#355D99";
  const tabColorAlt = isDark ? "#7AF2D0" : "#6C8DC2";
  const pieColors = isDark
    ? ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61"]
    : ["#476EAE", "#5F80BA", "#355D99", "#7B97C5", "#A7B9D9"];
  const tooltipStyle = {
    backgroundColor: isDark ? "#222" : "#fff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const {
    medicineKpis,
    supplyDemand,
    topMedicineDemand,
    productionBreakdown,
    medicineAvailability,
    qualityIssues,
    importExport,
    priceTrends,
    geoAccess,
    pharmaRegistry,
    inspectionPerformance,
    coldChainMonitoring,
  } = useMedicineData();

  const qualityTotal = useMemo(
    () => qualityIssues.reduce((sum, row) => sum + row.reports, 0),
    [],
  );
  const sortedCompanies = useMemo(() => {
    const items = [...pharmaRegistry];
    items.sort((a, b) => {
      const av = a[companySort.key];
      const bv = b[companySort.key];
      if (typeof av === "number" && typeof bv === "number") {
        return companySort.direction === "asc" ? av - bv : bv - av;
      }
      const result = String(av).localeCompare(String(bv));
      return companySort.direction === "asc" ? result : -result;
    });
    return items;
  }, [companySort]);
  const geoMaxAccess = Math.max(...geoAccess.map((row) => row.accessScore), 1);
  const geoByDivision = useMemo(
    () => new Map(geoAccess.map((row) => [row.division, row])),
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
      overview: medicineKpis,
      supplyDemand,
      topDemand: topMedicineDemand,
      production: productionBreakdown,
      availability: medicineAvailability,
      quality: qualityIssues,
      trade: importExport,
      price: priceTrends,
      access: geoAccess,
      registry: sortedCompanies,
      inspection: inspectionPerformance,
      coldChain: coldChainMonitoring,
    };

    downloadRowsAsCSV(rowsBySection[id], `medicine-${id}`);
  };
  const setSort = (key: CompanySortKey) => {
    setCompanySort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" },
    );
  };

  return (
    <div className="space-y-6">

      {showSection("overview") && showChart(["kpi"]) && (
        <section>
          <SectionHeader
            title="1. Top Health-Medicine KPIs"
            subtitle="At-a-glance medicine ecosystem status."
            sectionId="overview"
            mode={sectionMode("overview")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("overview") === "chart" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {medicineKpis.map((kpi) => (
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
            <Panel title="Top KPI Data Table">
              <DataTable
                rows={medicineKpis}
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

      {showSection("supplyDemand") && showChart(["line"]) && (
        <section>
          <SectionHeader
            title="2. Medicine Supply & Demand Trends"
            subtitle="Monthly supply-demand movement with shortage threshold."
            sectionId="supplyDemand"
            mode={sectionMode("supplyDemand")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("supplyDemand") === "chart" ? (
            <Panel title="Supply vs Demand (Units)">
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={supplyDemand}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                  <ReferenceLine
                    y={SAFE_SUPPLY_THRESHOLD}
                    stroke={tabColorMuted}
                    strokeDasharray="6 4"
                    label={{
                      value: "Threshold",
                      position: "insideTopRight",
                      fill: tabColorMuted,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="supply"
                    stroke={tabColor}
                    strokeWidth={2.8}
                    name="Supply"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="demand"
                    stroke={tabColorAlt}
                    strokeDasharray="6 4"
                    strokeWidth={2.8}
                    name="Demand"
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Supply & Demand Data Table">
              <DataTable
                rows={supplyDemand}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "Supply (Units)",
                    align: "right",
                    render: (row) => row.supply.toLocaleString(),
                  },
                  {
                    header: "Demand (Units)",
                    align: "right",
                    render: (row) => row.demand.toLocaleString(),
                  },
                  {
                    header: "Gap",
                    align: "right",
                    render: (row) => (
                      <span
                        style={{
                          color: row.gap < 0 ? tabColorMuted : tabColor,
                          fontWeight: 600,
                        }}
                      >
                        {row.gap.toLocaleString()}
                      </span>
                    ),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("topDemand") && showChart(["hbar"]) && (
        <section>
          <SectionHeader
            title="3. Top 10 Medicines by Demand"
            subtitle="Demand ranking across high-usage medicines."
            sectionId="topDemand"
            mode={sectionMode("topDemand")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("topDemand") === "chart" ? (
            <Panel title="Demand by Medicine (Units)">
              <ResponsiveContainer width="100%" height={390}>
                <BarChart data={topMedicineDemand} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="medicine"
                    width={100}
                    tick={{ fill: textColor, fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Bar dataKey="demand" fill={tabColor} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Top Demand Data Table">
              <DataTable
                rows={topMedicineDemand}
                rowKey={(row) => row.medicine}
                columns={[
                  { header: "Medicine", render: (row) => row.medicine },
                  {
                    header: "Demand (Units)",
                    align: "right",
                    render: (row) => row.demand.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("production") && showChart(["stacked"]) && (
        <section>
          <SectionHeader
            title="4. Pharmaceutical Production Breakdown"
            subtitle="Production mix by tablets, syrups, and injections."
            sectionId="production"
            mode={sectionMode("production")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("production") === "chart" ? (
            <Panel title="Production by Sector (Million Units)">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={productionBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="sector"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => `${value.toLocaleString()} M`}
                  />
                  <Legend />
                  <Bar
                    dataKey="tablets"
                    stackId="a"
                    fill={tabColor}
                    name="Tablets"
                  />
                  <Bar
                    dataKey="syrups"
                    stackId="a"
                    fill={tabColorAlt}
                    name="Syrups"
                  />
                  <Bar
                    dataKey="injections"
                    stackId="a"
                    fill={tabColorMuted}
                    name="Injections"
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Production Breakdown Data Table">
              <DataTable
                rows={productionBreakdown}
                rowKey={(row) => row.sector}
                columns={[
                  { header: "Sector", render: (row) => row.sector },
                  {
                    header: "Tablets (M)",
                    align: "right",
                    render: (row) => row.tablets.toLocaleString(),
                  },
                  {
                    header: "Syrups (M)",
                    align: "right",
                    render: (row) => row.syrups.toLocaleString(),
                  },
                  {
                    header: "Injections (M)",
                    align: "right",
                    render: (row) => row.injections.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("availability") &&
        (showChart(["table"]) || showChart(["combo"])) && (
          <section>
            <SectionHeader
              title="5. Medicine Availability by Region"
              subtitle="Stock, critical stock-outs, and days of supply by region."
              sectionId="availability"
              mode={sectionMode("availability")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("availability") === "chart" ? (
              <Panel title="Regional Stock and Days of Supply">
                <ResponsiveContainer width="100%" height={330}>
                  <ComposedChart data={medicineAvailability}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis
                      dataKey="region"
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
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar
                      yAxisId="left"
                      dataKey="stockUnits"
                      fill={tabColor}
                      name="Stock Units"
                    >
                      {medicineAvailability.map((row) => (
                        <Cell
                          key={row.region}
                          fill={
                            row.criticalStockOut >= 3 ? tabColorMuted : tabColor
                          }
                        />
                      ))}
                    </Bar>
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="daysOfSupply"
                      stroke={tabColorAlt}
                      strokeWidth={2.8}
                      dot={{ r: 4 }}
                      name="Days of Supply"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </Panel>
            ) : (
              <Panel title="Availability Data Table">
                <DataTable
                  rows={medicineAvailability}
                  rowKey={(row) => row.region}
                  columns={[
                    { header: "Region", render: (row) => row.region },
                    {
                      header: "Medicine Stock (Units)",
                      align: "right",
                      render: (row) => row.stockUnits.toLocaleString(),
                    },
                    {
                      header: "Critical Stock Out",
                      align: "right",
                      render: (row) => row.criticalStockOut.toLocaleString(),
                    },
                    {
                      header: "Days of Supply",
                      align: "right",
                      render: (row) => row.daysOfSupply.toLocaleString(),
                    },
                    {
                      header: "Status",
                      render: (row) => {
                        const style = availabilityStatus(
                          row.criticalStockOut,
                          row.daysOfSupply,
                          isDark,
                        );
                        return (
                          <span
                            className="inline-flex rounded-md px-2 py-1 text-xs font-semibold"
                            style={{
                              backgroundColor: style.bg,
                              color: style.color,
                            }}
                          >
                            {style.text}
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

      {showSection("quality") && showChart(["pie"]) && (
        <section>
          <SectionHeader
            title="6. Drug Safety & Quality Issues"
            subtitle="Distribution of reported quality and drug safety concerns."
            sectionId="quality"
            mode={sectionMode("quality")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("quality") === "chart" ? (
            <Panel title="Quality Issue Categories">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                  <Pie
                    data={qualityIssues}
                    dataKey="reports"
                    nameKey="category"
                    outerRadius={90}
                    label={({ value }) =>
                      `${((value / qualityTotal) * 100).toFixed(1)}%`
                    }
                  >
                    {qualityIssues.map((row, idx) => (
                      <Cell
                        key={row.category}
                        fill={pieColors[idx % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) =>
                      `${value.toLocaleString()} reports`
                    }
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Quality Issue Data Table">
              <DataTable
                rows={qualityIssues}
                rowKey={(row) => row.category}
                columns={[
                  { header: "Category", render: (row) => row.category },
                  {
                    header: "Reports",
                    align: "right",
                    render: (row) => row.reports.toLocaleString(),
                  },
                  {
                    header: "Share (%)",
                    align: "right",
                    render: (row) =>
                      ((row.reports / qualityTotal) * 100).toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("trade") && showChart(["combo"]) && (
        <section>
          <SectionHeader
            title="7. Medicine Imports vs Exports"
            subtitle="Trade movement with imports on left axis and exports on right axis."
            sectionId="trade"
            mode={sectionMode("trade")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("trade") === "chart" ? (
            <Panel title="Imports vs Exports (USD Million)">
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={importExport}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="year"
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
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="imports"
                    fill={tabColor}
                    name="Imports"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="exports"
                    stroke={tabColorAlt}
                    strokeWidth={2.8}
                    dot={{ r: 4 }}
                    name="Exports"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Import-Export Data Table">
              <DataTable
                rows={importExport}
                rowKey={(row) => row.year}
                columns={[
                  { header: "Year", render: (row) => row.year },
                  {
                    header: "Imports (USD M)",
                    align: "right",
                    render: (row) => row.imports.toLocaleString(),
                  },
                  {
                    header: "Exports (USD M)",
                    align: "right",
                    render: (row) => row.exports.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("price") && showChart(["combo", "line"]) && (
        <section>
          <SectionHeader
            title="8. Medicine Price Trends"
            subtitle="Average medicine price index with inflation percentage."
            sectionId="price"
            mode={sectionMode("price")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("price") === "chart" ? (
            <Panel title="Price Index and Inflation">
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={priceTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="year"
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
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="avgPriceIndex"
                    fill={tabColor}
                    name="Average Price Index"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="inflation"
                    stroke={tabColorAlt}
                    strokeWidth={2.8}
                    dot={{ r: 4 }}
                    name="Price Inflation (%)"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Price Trend Data Table">
              <DataTable
                rows={priceTrends}
                rowKey={(row) => row.year}
                columns={[
                  { header: "Year", render: (row) => row.year },
                  {
                    header: "Average Price Index",
                    align: "right",
                    render: (row) => row.avgPriceIndex.toLocaleString(),
                  },
                  {
                    header: "Price Inflation (%)",
                    align: "right",
                    render: (row) => row.inflation.toFixed(1),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("access") && showChart(["heatmap", "table"]) && (
        <section>
          <SectionHeader
            title="9. Geo Access Index"
            subtitle="Division-level medicine access map and coverage scores."
            sectionId="access"
            mode={sectionMode("access")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("access") === "chart" ? (
            <Panel title="Bangladesh Division Access Heatmap">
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
                    aria-label="Bangladesh medicine access heat map by division"
                  >
                    {divisionMapShapes.map((shape) => {
                      const stats = geoByDivision.get(shape.division);
                      if (!stats) return null;
                      const intensity = Math.min(
                        stats.accessScore / geoMaxAccess,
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
                            {stats.accessScore}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {geoAccess.map((row) => (
                    <div
                      key={row.division}
                      className="rounded-xl p-3"
                      style={{
                        backgroundColor: accessColor(row.accessScore, isDark),
                        color: "var(--color-text)",
                      }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide">
                        {row.displayName}
                      </p>
                      <p className="text-2xl font-bold">{row.accessScore}</p>
                      <p className="text-xs">
                        Supply coverage: {row.supplyCoverage}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="Geo Access Data Table">
              <DataTable
                rows={geoAccess}
                rowKey={(row) => row.division}
                columns={[
                  { header: "Division", render: (row) => row.displayName },
                  {
                    header: "Access Score (0-100)",
                    align: "right",
                    render: (row) => (
                      <span
                        className="inline-flex rounded-md px-2 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: accessColor(row.accessScore, isDark),
                          color: "var(--color-text)",
                        }}
                      >
                        {row.accessScore}
                      </span>
                    ),
                  },
                  {
                    header: "Supply Coverage (%)",
                    align: "right",
                    render: (row) => row.supplyCoverage.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("registry") && showChart(["table", "hbar"]) && (
        <section>
          <SectionHeader
            title="10. Pharma Company Registry"
            subtitle="Company listing with sortable table and license coverage view."
            sectionId="registry"
            mode={sectionMode("registry")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("registry") === "chart" ? (
            <Panel title="Active Licenses by Company">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={sortedCompanies} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    tick={{ fill: textColor, fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="company"
                    tick={{ fill: textColor, fontSize: 10 }}
                    width={140}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Bar
                    dataKey="activeLicenses"
                    fill={tabColor}
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Sortable Pharma Company Registry">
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
                      {(
                        [
                          ["company", "Company"],
                          ["type", "Type"],
                          ["location", "Location"],
                          ["activeLicenses", "Active Licenses"],
                          ["certificationDate", "Certification Date"],
                        ] as [CompanySortKey, string][]
                      ).map(([key, label]) => {
                        const active = companySort.key === key;
                        return (
                          <th
                            key={key}
                            className="py-2.5 px-3 text-left font-semibold"
                            style={{ color: "var(--color-text-secondary)" }}
                          >
                            <button
                              className="inline-flex items-center gap-1"
                              onClick={() => setSort(key)}
                              style={{ color: "inherit" }}
                            >
                              {label}
                              <span style={{ opacity: active ? 1 : 0.45 }}>
                                {active && companySort.direction === "asc"
                                  ? "ASC"
                                  : "DESC"}
                              </span>
                            </button>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedCompanies.map((row, index) => (
                      <tr
                        key={row.company}
                        style={{
                          borderBottom: "1px solid var(--color-border)",
                          backgroundColor:
                            index % 2 === 0
                              ? "var(--color-surface)"
                              : "var(--color-surface-alt)",
                        }}
                      >
                        <td
                          className="py-2.5 px-3"
                          style={{ color: "var(--color-text)" }}
                        >
                          {row.company}
                        </td>
                        <td
                          className="py-2.5 px-3"
                          style={{ color: "var(--color-text)" }}
                        >
                          {row.type}
                        </td>
                        <td
                          className="py-2.5 px-3"
                          style={{ color: "var(--color-text)" }}
                        >
                          {row.location}
                        </td>
                        <td
                          className="py-2.5 px-3 text-right"
                          style={{ color: "var(--color-text)" }}
                        >
                          {row.activeLicenses.toLocaleString()}
                        </td>
                        <td
                          className="py-2.5 px-3"
                          style={{ color: "var(--color-text)" }}
                        >
                          {row.certificationDate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </section>
      )}

      {showSection("inspection") && showChart(["combo", "line"]) && (
        <section>
          <SectionHeader
            title="11. Regulatory Inspections & Compliance"
            subtitle="Monthly inspection count, violation findings, and recall actions."
            sectionId="inspection"
            mode={sectionMode("inspection")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("inspection") === "chart" ? (
            <Panel title="Inspection vs Violations (Monthly)">
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={inspectionPerformance}>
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
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="inspections"
                    fill={tabColor}
                    name="Inspections"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="violations"
                    stroke={tabColorMuted}
                    strokeWidth={2.8}
                    dot={{ r: 4 }}
                    name="Violations"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="recalls"
                    stroke={tabColorAlt}
                    strokeDasharray="5 3"
                    strokeWidth={2.2}
                    dot={{ r: 3.5 }}
                    name="Recalls"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Inspection Performance Data Table">
              <DataTable
                rows={inspectionPerformance}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "Inspections",
                    align: "right",
                    render: (row) => row.inspections.toLocaleString(),
                  },
                  {
                    header: "Violations",
                    align: "right",
                    render: (row) => row.violations.toLocaleString(),
                  },
                  {
                    header: "Recalls",
                    align: "right",
                    render: (row) => row.recalls.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("coldChain") && showChart(["combo", "line"]) && (
        <section>
          <SectionHeader
            title="12. Cold Chain Monitoring"
            subtitle="Division-level vaccine cold-chain utilization, breach events, and backup hours."
            sectionId="coldChain"
            mode={sectionMode("coldChain")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("coldChain") === "chart" ? (
            <Panel title="Cold Chain Performance by Division">
              <ResponsiveContainer width="100%" height={340}>
                <ComposedChart data={coldChainMonitoring}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="division"
                    tick={{ fill: textColor, fontSize: 10 }}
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
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="utilization"
                    fill={tabColor}
                    name="Utilization (%)"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="breaches"
                    stroke={tabColorMuted}
                    strokeWidth={2.8}
                    dot={{ r: 4 }}
                    name="Breach Incidents"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="backupHours"
                    stroke={tabColorAlt}
                    strokeDasharray="4 3"
                    strokeWidth={2.4}
                    dot={{ r: 3.5 }}
                    name="Backup Hours"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Panel>
          ) : (
            <Panel title="Cold Chain Monitoring Data Table">
              <DataTable
                rows={coldChainMonitoring}
                rowKey={(row) => row.division}
                columns={[
                  { header: "Division", render: (row) => row.division },
                  {
                    header: "Utilization (%)",
                    align: "right",
                    render: (row) => row.utilization.toLocaleString(),
                  },
                  {
                    header: "Breach Incidents",
                    align: "right",
                    render: (row) => row.breaches.toLocaleString(),
                  },
                  {
                    header: "Backup Hours",
                    align: "right",
                    render: (row) => row.backupHours.toLocaleString(),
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
          <p style={{ color: "var(--color-text)" }}>Loading medicine ministry chart data from API...</p>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-300 p-4" style={{ backgroundColor: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
          <p style={{ color: "#DC2626" }}>Unable to load API charts: {apiError}</p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>No medicine ministry chart categories available from API yet.</p>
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
                  <button onClick={() => { const allRows = category.charts.flatMap((c) => getNumericChartRows(c.data || [])); downloadRowsAsCSV(allRows, `medicine-${catKey}`); }} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: "var(--color-surface-alt)", color: "var(--color-text)", borderColor: "var(--color-border)", borderRadius: "8px", padding: "0.6rem" }} title="Download CSV" aria-label="Download CSV"><FiDownload size={18} /></button>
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

