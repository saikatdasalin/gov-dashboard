import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FiDownload, FiTable, FiTrendingUp } from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../KPICard";
import ChartBoxMetaPanel from "../ChartBoxMetaPanel";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useInformationData } from "../../hooks/useDashboardData";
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

type TimeRange = "7d" | "30d" | "90d";
type ChartFilter =
  | "all"
  | "kpi"
  | "line"
  | "bar"
  | "pie"
  | "area"
  | "radar"
  | "list"
  | "heatmap";
type ViewMode = "chart" | "table";
type SectionId =
  | "overview"
  | "media"
  | "press"
  | "film"
  | "citizen"
  | "social"
  | "fake"
  | "trends"
  | "geo"
  | "alerts"
  | "digital"
  | "culture";

interface TableColumn<T> {
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

const PIE_COLORS = ["#476EAE", "#5F80BA", "#355D99", "#7B97C5", "#A7B9D9"];
const PIE_DARK_COLORS = ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61"];
const TAB_SEARCH_KEYWORDS = [
  "information",
  "information broadcasting",
  "information ministry",
];
const TAB_ID: MinistryTab = "information";
const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Overview KPIs",
  media: "Media Regulation",
  press: "Press Publications Hub",
  film: "Film Content Statistics",
  citizen: "Citizen Services Grievances",
  social: "Social Media Public Engagement",
  fake: "Fake News Misinformation Monitoring",
  trends: "Key Indices Trends Over Time",
  geo: "Geographic Views",
  alerts: "Actionable Alerts Insights",
  digital: "Digital Information Access",
  culture: "Cultural Community Broadcasting",
};
const SECTION_SEARCH_KEYWORDS: Record<SectionId, string[]> = {
  overview: ["overview", "kpi", "top-level", "operational trend"],
  media: ["media", "regulation", "license", "renewal"],
  press: ["press", "publications", "notice", "timeline"],
  film: ["film", "content", "genre", "yearly"],
  citizen: ["citizen", "service", "grievance", "complaint"],
  social: ["social", "engagement", "public", "reach"],
  fake: ["fake", "misinformation", "news", "risk"],
  trends: ["trends", "indices", "time"],
  geo: ["geo", "geographic", "map", "division"],
  alerts: ["alerts", "insights", "forecast", "priority"],
  digital: ["digital", "access", "udc", "broadband"],
  culture: ["culture", "community", "broadcasting", "audience"],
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
      <h3
        className="text-base font-semibold"
        style={{ color: "var(--color-text)" }}
      >
        {t(title)}
      </h3>
      <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
        {t(subtitle)}
      </p>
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

function pickRange(size: number, range: TimeRange) {
  if (range === "7d") return size >= 4 ? 4 : size;
  if (range === "30d") return size >= 8 ? 8 : size;
  return size;
}

export default function InformationTabContent({
  sectionSearch = "",
}: {
  sectionSearch?: string;
}) {
  const { isDark } = useTheme();

  const {
    overviewList,
    licenseByMedia,
    renewalStatus,
    divisionStats,
    bangladeshOutlinePath,
    divisionMapPoints,
    noticeTypes,
    timelineItems,
    complaintTypes,
    genreData,
    filmYearlyData,
    fakeSource,
    fakeNewsTopic,
    riskRadar,
    alerts,
    forecastData,
    digitalAccessByDivision,
    outreachTrend,
    communityBroadcastInitiatives,
    monthlySeries,
    culturalProgramMix,
  } = useInformationData();

  const normalizedSectionSearch = sectionSearch.trim().toLowerCase();
  const timeRange: TimeRange = "30d";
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
          `${import.meta.env.VITE_API_URL}/information_broadcasting/chartData`,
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
  const colors = isDark ? PIE_DARK_COLORS : PIE_COLORS;
  const tooltipStyle = {
    backgroundColor: isDark ? "#222" : "#fff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const slice = pickRange(monthlySeries.length, timeRange);
  const trend = useMemo(() => monthlySeries.slice(-slice), [slice]);
  const filteredMedia = licenseByMedia;
  const filteredGeo = divisionStats;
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
      overview: overviewList,
      media: filteredMedia,
      press: timelineItems,
      film: filmYearlyData,
      citizen: trend,
      social: trend,
      fake: fakeNewsTopic,
      trends: trend,
      geo: filteredGeo,
      alerts: forecastData,
      digital: digitalAccessByDivision,
      culture: culturalProgramMix,
    };

    downloadRowsAsCSV(rowsBySection[id], `information-${id}`);
  };

  return (
    <div className="space-y-6">

      {showSection("overview") &&
        (showChart(["kpi"]) || showChart(["area", "line"])) && (
          <section>
            <SectionHeader
              title="1. Overview KPIs"
              subtitle="Top-level operational status cards."
              sectionId="overview"
              mode={sectionMode("overview")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("overview") === "chart" ? (
              <>
                {showChart(["kpi"]) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                    {overviewList.map((kpi) => (
                      <KPICard
                        key={kpi.label}
                        title={kpi.label}
                        value={kpi.value}
                        change={kpi.change}
                        icon={kpi.icon}
                        isPositive={kpi.isPositive ?? true}
                      />
                    ))}
                  </div>
                )}
                {showChart(["area", "line"]) && (
                  <Panel title="Operational Trend (Area + Line)">
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={trend}>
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
                        <Area
                          type="monotone"
                          dataKey="notices"
                          stroke={colors[0]}
                          fill={colors[0]}
                          fillOpacity={0.2}
                        />
                        <Line
                          type="monotone"
                          dataKey="complaints"
                          stroke={colors[2]}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </>
            ) : (
              <Panel title="Overview KPI Data Table">
                <DataTable
                  rows={overviewList}
                  rowKey={(row) => row.label}
                  columns={[
                    { header: "Metric", render: (row) => row.label },
                    {
                      header: "Value",
                      align: "right",
                      render: (row) => row.value.toLocaleString(),
                    },
                    { header: "Change", render: (row) => row.change },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("media") && (showChart(["bar"]) || showChart(["pie"])) && (
        <section>
          <SectionHeader
            title="2. Media Regulation"
            subtitle="Licensing and compliance status."
            sectionId="media"
            mode={sectionMode("media")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("media") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {showChart(["bar"]) && (
                <Panel title="License Status by Media Type (Stacked Bar)">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={filteredMedia}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis
                        dataKey="mediaType"
                        tick={{ fill: textColor, fontSize: 11 }}
                      />
                      <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                      <Bar dataKey="active" stackId="a" fill={colors[0]} />
                      <Bar dataKey="pending" stackId="a" fill={colors[1]} />
                      <Bar dataKey="expired" stackId="a" fill={colors[2]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Panel>
              )}
              {showChart(["pie"]) && (
                <Panel title="Renewal Status (Pie)">
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart
                      margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                    >
                      <Pie
                        data={renewalStatus}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        label
                      >
                        {renewalStatus.map((row, idx) => (
                          <Cell
                            key={row.name}
                            fill={colors[idx % colors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Panel>
              )}
            </div>
          ) : (
            <Panel title="Media Regulation Data Table">
              <DataTable
                rows={filteredMedia}
                rowKey={(row) => row.mediaType}
                columns={[
                  { header: "Media Type", render: (row) => row.mediaType },
                  {
                    header: "Active",
                    align: "right",
                    render: (row) => row.active.toLocaleString(),
                  },
                  {
                    header: "Pending",
                    align: "right",
                    render: (row) => row.pending.toLocaleString(),
                  },
                  {
                    header: "Expired",
                    align: "right",
                    render: (row) => row.expired.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("press") && (showChart(["list"]) || showChart(["pie"])) && (
        <section>
          <SectionHeader
            title="3. Press & Publications Hub"
            subtitle="Timeline, notice types, and public communication."
            sectionId="press"
            mode={sectionMode("press")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("press") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {showChart(["list"]) && (
                <Panel title="Press Release Timeline">
                  {timelineItems.map((x) => (
                    <div
                      key={x.title}
                      className="rounded-xl border px-3 py-2 mb-2"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-surface-alt)",
                      }}
                    >
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "var(--color-text)" }}
                      >
                        {x.title}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "var(--color-text-secondary)" }}
                      >
                        {x.date}
                      </p>
                    </div>
                  ))}
                </Panel>
              )}
              {showChart(["pie"]) && (
                <Panel title="Notice Type Mix (Pie)">
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart
                      margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                    >
                      <Pie
                        data={noticeTypes}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={80}
                        label
                      >
                        {noticeTypes.map((row, idx) => (
                          <Cell
                            key={row.name}
                            fill={colors[idx % colors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Panel>
              )}
            </div>
          ) : (
            <Panel title="Press & Publications Data Table">
              <DataTable
                rows={timelineItems}
                rowKey={(row) => row.title}
                columns={[
                  { header: "Date", render: (row) => row.date },
                  { header: "Title", render: (row) => row.title },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("film") &&
        (showChart(["bar"]) || showChart(["pie", "line"])) && (
          <section>
            <SectionHeader
              title="4. Film & Content Statistics"
              subtitle="Film certifications, genres, and approval delay."
              sectionId="film"
              mode={sectionMode("film")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("film") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["bar"]) && (
                  <Panel title="Films Certified by Year (Bar)">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={filmYearlyData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="year"
                          tick={{ fill: textColor, fontSize: 11 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="count" fill={colors[0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["pie", "line"]) && (
                  <Panel title="Genre Distribution + Approval Delay">
                    <div className="grid grid-cols-1 gap-3">
                      <ResponsiveContainer width="100%" height={320}>
                        <PieChart
                          margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                        >
                          <Pie
                            data={genreData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={50}
                            outerRadius={80}
                            label
                          >
                            {genreData.map((row, idx) => (
                              <Cell
                                key={row.name}
                                fill={colors[idx % colors.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={trend}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={gridColor}
                          />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: textColor, fontSize: 10 }}
                          />
                          <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Line
                            type="monotone"
                            dataKey="approvalDelay"
                            stroke={colors[1]}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Film & Content Data Table">
                <DataTable
                  rows={filmYearlyData}
                  rowKey={(row) => row.year}
                  columns={[
                    { header: "Year", render: (row) => row.year },
                    {
                      header: "Films Certified",
                      align: "right",
                      render: (row) => row.count.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("citizen") &&
        (showChart(["line"]) || showChart(["pie"])) && (
          <section>
            <SectionHeader
              title="5. Citizen Services & Grievances"
              subtitle="Requests, complaint categories, and processing trend."
              sectionId="citizen"
              mode={sectionMode("citizen")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("citizen") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["line"]) && (
                  <Panel title="Requests and Response Trend">
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={trend}>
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
                          dataKey="notices"
                          stroke={colors[0]}
                          name="Requests"
                        />
                        <Line
                          type="monotone"
                          dataKey="complaints"
                          stroke={colors[2]}
                          name="Complaints"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["pie"]) && (
                  <Panel title="Complaint Categories (Pie)">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart
                        margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                      >
                        <Pie
                          data={complaintTypes}
                          dataKey="value"
                          nameKey="name"
                          outerRadius={90}
                          label
                        >
                          {complaintTypes.map((row, idx) => (
                            <Cell
                              key={row.name}
                              fill={colors[idx % colors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Citizen Services Data Table">
                <DataTable
                  rows={trend}
                  rowKey={(row) => row.month}
                  columns={[
                    { header: "Month", render: (row) => row.month },
                    {
                      header: "Requests",
                      align: "right",
                      render: (row) => row.notices.toLocaleString(),
                    },
                    {
                      header: "Complaints",
                      align: "right",
                      render: (row) => row.complaints.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("social") &&
        (showChart(["line"]) || showChart(["area"])) && (
          <section>
            <SectionHeader
              title="6. Social Media & Public Engagement"
              subtitle="Followers growth and engagement outcomes."
              sectionId="social"
              mode={sectionMode("social")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("social") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["line"]) && (
                  <Panel title="Followers Growth (Line)">
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={trend}>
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
                        <Line
                          type="monotone"
                          dataKey="followers"
                          stroke={colors[0]}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["area"]) && (
                  <Panel title="Engagement Trend (Area)">
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={trend}>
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
                        <Area
                          type="monotone"
                          dataKey="engagement"
                          stroke={colors[1]}
                          fill={colors[1]}
                          fillOpacity={0.22}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Public Engagement Data Table">
                <DataTable
                  rows={trend}
                  rowKey={(row) => row.month}
                  columns={[
                    { header: "Month", render: (row) => row.month },
                    {
                      header: "Followers",
                      align: "right",
                      render: (row) => row.followers.toLocaleString(),
                    },
                    {
                      header: "Engagement",
                      align: "right",
                      render: (row) => row.engagement.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("fake") &&
        (showChart(["bar"]) || showChart(["pie", "radar"])) && (
          <section>
            <SectionHeader
              title="7. Fake News & Misinformation Monitoring"
              subtitle="Flagged items by topic, source distribution, and risk profile."
              sectionId="fake"
              mode={sectionMode("fake")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("fake") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["bar"]) && (
                  <Panel title="Flagged Fake News by Topic (Bar)">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={fakeNewsTopic}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="topic"
                          tick={{ fill: textColor, fontSize: 10 }}
                          angle={-15}
                          textAnchor="end"
                          height={55}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="count" fill={colors[2]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["pie", "radar"]) && (
                  <Panel title="Source Share + Risk Radar">
                    <div className="grid grid-cols-1 gap-3">
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={fakeSource}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={75}
                          >
                            {fakeSource.map((row, idx) => (
                              <Cell
                                key={row.name}
                                fill={colors[idx % colors.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      <ResponsiveContainer width="100%" height={220}>
                        <RadarChart data={riskRadar}>
                          <PolarGrid />
                          <PolarAngleAxis
                            dataKey="source"
                            tick={{ fill: textColor, fontSize: 10 }}
                          />
                          <PolarRadiusAxis
                            tick={{ fill: textColor, fontSize: 9 }}
                          />
                          <Radar
                            dataKey="risk"
                            stroke={colors[1]}
                            fill={colors[1]}
                            fillOpacity={0.35}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Misinformation Data Table">
                <DataTable
                  rows={fakeNewsTopic}
                  rowKey={(row) => row.topic}
                  columns={[
                    { header: "Topic", render: (row) => row.topic },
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

      {showSection("trends") && showChart(["line"]) && (
        <section>
          <SectionHeader
            title="8. Key Indices & Trends Over Time"
            subtitle="Monthly license activity, notices, complaints, and opinion."
            sectionId="trends"
            mode={sectionMode("trends")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("trends") === "chart" ? (
            <>
              {showChart(["line"]) && (
                <Panel title="Trend Comparison (Multi-Line)">
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: textColor, fontSize: 11 }}
                      />
                      <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="licenses"
                        stroke={colors[0]}
                        name="License Activity"
                      />
                      <Line
                        type="monotone"
                        dataKey="notices"
                        stroke={colors[1]}
                        name="Press Notices"
                      />
                      <Line
                        type="monotone"
                        dataKey="complaints"
                        stroke={colors[2]}
                        name="Complaints"
                      />
                      <Line
                        type="monotone"
                        dataKey="opinion"
                        stroke={colors[2]}
                        name="Public Opinion"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Panel>
              )}
            </>
          ) : (
            <Panel title="Indices & Trends Data Table">
              <DataTable
                rows={trend}
                rowKey={(row) => row.month}
                columns={[
                  { header: "Month", render: (row) => row.month },
                  {
                    header: "License Activity",
                    align: "right",
                    render: (row) => row.licenses.toLocaleString(),
                  },
                  {
                    header: "Press Notices",
                    align: "right",
                    render: (row) => row.notices.toLocaleString(),
                  },
                  {
                    header: "Complaints",
                    align: "right",
                    render: (row) => row.complaints.toLocaleString(),
                  },
                  {
                    header: "Public Opinion",
                    align: "right",
                    render: (row) => row.opinion.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("geo") && (showChart(["bar"]) || showChart(["heatmap"])) && (
        <section>
          <SectionHeader
            title="9. Geographic Views"
            subtitle="Regional requests and outlet-density heatmap."
            sectionId="geo"
            mode={sectionMode("geo")}
            onModeChange={setSectionMode}
            onDownloadCsv={handleDownloadCsv}
          />
          {sectionMode("geo") === "chart" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {showChart(["bar"]) && (
                <Panel title="Citizen Requests by Division (Bar)">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={filteredGeo}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis
                        dataKey="division"
                        tick={{ fill: textColor, fontSize: 10 }}
                      />
                      <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="requests" fill={colors[0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Panel>
              )}
              {showChart(["heatmap"]) && (
                <Panel title="Media Density Heat Blocks">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div
                      className="rounded-xl border p-3"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-surface-alt)",
                      }}
                    >
                      <svg
                        viewBox="0 0 320 460"
                        className="h-[320px] w-full"
                        role="img"
                        aria-label="Bangladesh map showing media density heat values"
                      >
                        <path
                          d={bangladeshOutlinePath}
                          fill={
                            isDark
                              ? "rgba(29,205,159,0.12)"
                              : "rgba(71,110,174,0.1)"
                          }
                          stroke={isDark ? "#1DCD9F" : "#476EAE"}
                          strokeWidth={1.4}
                        />
                        {filteredGeo.map((item) => {
                          const point = divisionMapPoints[item.division];
                          if (!point) return null;
                          const intensity = Math.min(item.density / 100, 1);
                          const bubbleRadius = 10 + intensity * 7;
                          const bubbleColor = isDark
                            ? `rgba(29,205,159,${0.25 + intensity * 0.7})`
                            : `rgba(71,110,174,${0.24 + intensity * 0.68})`;

                          return (
                            <g key={item.division}>
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r={bubbleRadius}
                                fill={bubbleColor}
                                stroke={isDark ? "#7AF2D0" : "#355D99"}
                                strokeWidth={1.1}
                              />
                              <text
                                x={point.x}
                                y={point.y + 3}
                                textAnchor="middle"
                                fontSize={10}
                                fontWeight={700}
                                fill="#ffffff"
                              >
                                {item.density}
                              </text>
                              <text
                                x={point.x}
                                y={point.y + bubbleRadius + 12}
                                textAnchor="middle"
                                fontSize={8}
                                fill={textColor}
                              >
                                {item.division}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                      <div
                        className="mt-2 flex items-center gap-2 text-xs"
                        style={{ color: "var(--color-text-secondary)" }}
                      >
                        <span>Low</span>
                        <div
                          className="h-2 flex-1 rounded-full"
                          style={{
                            background: isDark
                              ? "linear-gradient(90deg, rgba(29,205,159,0.25), rgba(29,205,159,0.95))"
                              : "linear-gradient(90deg, rgba(71,110,174,0.2), rgba(71,110,174,0.9))",
                          }}
                        />
                        <span>High</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {filteredGeo.map((item) => {
                        const intensity = Math.min(item.density / 100, 1);
                        const bg = isDark
                          ? `rgba(29,205,159,${0.16 + intensity * 0.68})`
                          : `rgba(71,110,174,${0.12 + intensity * 0.68})`;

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
                              {item.density}
                            </p>
                            <p
                              className="text-xs"
                              style={{ color: "var(--color-text-secondary)" }}
                            >
                              Incidents: {item.incidents}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Panel>
              )}
            </div>
          ) : (
            <Panel title="Geographic Data Table">
              <DataTable
                rows={filteredGeo}
                rowKey={(row) => row.division}
                columns={[
                  { header: "Division", render: (row) => row.division },
                  {
                    header: "Requests",
                    align: "right",
                    render: (row) => row.requests.toLocaleString(),
                  },
                  {
                    header: "Licenses",
                    align: "right",
                    render: (row) => row.licenses.toLocaleString(),
                  },
                  {
                    header: "Density",
                    align: "right",
                    render: (row) => row.density.toLocaleString(),
                  },
                  {
                    header: "Incidents",
                    align: "right",
                    render: (row) => row.incidents.toLocaleString(),
                  },
                ]}
              />
            </Panel>
          )}
        </section>
      )}

      {showSection("alerts") &&
        (showChart(["list"]) || showChart(["line"])) && (
          <section>
            <SectionHeader
              title="10. Actionable Alerts & Insights"
              subtitle="Expiring licenses, issue spikes, and forecast indicators."
              sectionId="alerts"
              mode={sectionMode("alerts")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("alerts") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["list"]) && (
                  <Panel title="Priority Alerts">
                    <div className="space-y-2">
                      {alerts.map((a) => (
                        <div
                          key={a.title}
                          className="rounded-xl border p-3"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-surface-alt)",
                          }}
                        >
                          <p
                            className="text-sm font-semibold"
                            style={{ color: "var(--color-text)" }}
                          >
                            {a.title}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: "var(--color-text-secondary)" }}
                          >
                            {a.severity} | {a.owner} | ETA {a.eta}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}
                {showChart(["line"]) && (
                  <Panel title="Forecast (Line)">
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={forecastData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="quarter"
                          tick={{ fill: textColor, fontSize: 11 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="expectedLicenses"
                          stroke={colors[0]}
                        />
                        <Line
                          type="monotone"
                          dataKey="expectedComplaints"
                          stroke={colors[2]}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Alerts & Forecast Data Table">
                <DataTable
                  rows={forecastData}
                  rowKey={(row) => row.quarter}
                  columns={[
                    { header: "Quarter", render: (row) => row.quarter },
                    {
                      header: "Expected Licenses",
                      align: "right",
                      render: (row) => row.expectedLicenses.toLocaleString(),
                    },
                    {
                      header: "Expected Complaints",
                      align: "right",
                      render: (row) => row.expectedComplaints.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("digital") &&
        (showChart(["bar"]) || showChart(["line"])) && (
          <section>
            <SectionHeader
              title="11. Digital Information Access"
              subtitle="Union Digital Centers, citizen service reach, and broadband coverage by division."
              sectionId="digital"
              mode={sectionMode("digital")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("digital") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["bar"]) && (
                  <Panel title="UDC Service Reach (Bar)">
                    <ResponsiveContainer width="100%" height={270}>
                      <BarChart data={digitalAccessByDivision}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="division"
                          tick={{ fill: textColor, fontSize: 10 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                        <Bar
                          dataKey="udcCenters"
                          fill={colors[0]}
                          name="UDC Centers"
                        />
                        <Bar
                          dataKey="citizensServed"
                          fill={colors[1]}
                          name="Citizens Served"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["line"]) && (
                  <Panel title="Broadband Coverage (%)">
                    <ResponsiveContainer width="100%" height={270}>
                      <LineChart data={digitalAccessByDivision}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="division"
                          tick={{ fill: textColor, fontSize: 10 }}
                        />
                        <YAxis
                          tick={{ fill: textColor, fontSize: 10 }}
                          domain={[0, 100]}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line
                          type="monotone"
                          dataKey="broadbandCoverage"
                          stroke={colors[2]}
                          dot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Digital Information Access Data Table">
                <DataTable
                  rows={digitalAccessByDivision}
                  rowKey={(row) => row.division}
                  columns={[
                    { header: "Division", render: (row) => row.division },
                    {
                      header: "UDC Centers",
                      align: "right",
                      render: (row) => row.udcCenters.toLocaleString(),
                    },
                    {
                      header: "Citizens Served",
                      align: "right",
                      render: (row) => row.citizensServed.toLocaleString(),
                    },
                    {
                      header: "Broadband Coverage",
                      align: "right",
                      render: (row) => `${row.broadbandCoverage}%`,
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {showSection("culture") &&
        (showChart(["pie"]) || showChart(["line", "list"])) && (
          <section>
            <SectionHeader
              title="12. Cultural & Community Broadcasting"
              subtitle="Program mix, audience trend, and active national outreach initiatives."
              sectionId="culture"
              mode={sectionMode("culture")}
              onModeChange={setSectionMode}
              onDownloadCsv={handleDownloadCsv}
            />
            {sectionMode("culture") === "chart" ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {showChart(["pie"]) && (
                  <Panel title="Program Type Share (Pie)">
                    <ResponsiveContainer width="100%" height={500}>
                      <PieChart
                        margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                      >
                        <Pie
                          data={culturalProgramMix}
                          dataKey="episodes"
                          nameKey="programType"
                          outerRadius={90}
                          label
                        >
                          {culturalProgramMix.map((row, idx) => (
                            <Cell
                              key={row.programType}
                              fill={colors[idx % colors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["line"]) && (
                  <Panel title="Audience Reach Trend (Millions)">
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={outreachTrend}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridColor}
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: textColor, fontSize: 10 }}
                        />
                        <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="tvAudienceM"
                          stroke={colors[0]}
                          name="TV Audience"
                        />
                        <Line
                          type="monotone"
                          dataKey="radioAudienceM"
                          stroke={colors[1]}
                          name="Radio Audience"
                        />
                        <Line
                          type="monotone"
                          dataKey="socialReachM"
                          stroke={colors[2]}
                          name="Social Reach"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                )}
                {showChart(["list"]) && (
                  <Panel title="Community Broadcast Initiatives">
                    <div className="space-y-2">
                      {communityBroadcastInitiatives.map((item) => (
                        <div
                          key={item.initiative}
                          className="rounded-xl border p-3"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-surface-alt)",
                          }}
                        >
                          <p
                            className="text-sm font-semibold"
                            style={{ color: "var(--color-text)" }}
                          >
                            {item.initiative}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: "var(--color-text-secondary)" }}
                          >
                            {item.owner} | {item.status} | Start {item.start}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}
              </div>
            ) : (
              <Panel title="Cultural Broadcasting Data Table">
                <DataTable
                  rows={culturalProgramMix}
                  rowKey={(row) => row.programType}
                  columns={[
                    {
                      header: "Program Type",
                      render: (row) => row.programType,
                    },
                    {
                      header: "Episodes",
                      align: "right",
                      render: (row) => row.episodes.toLocaleString(),
                    },
                  ]}
                />
              </Panel>
            )}
          </section>
        )}

      {apiLoading && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>Loading information & broadcasting chart data from API...</p>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-300 p-4" style={{ backgroundColor: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
          <p style={{ color: "#DC2626" }}>Unable to load API charts: {apiError}</p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div className="rounded-xl border p-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>No information & broadcasting chart categories available from API yet.</p>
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
                  <button onClick={() => { const allRows = category.charts.flatMap((c) => getNumericChartRows(c.data || [])); downloadRowsAsCSV(allRows, `information-${catKey}`); }} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: "var(--color-surface-alt)", color: "var(--color-text)", borderColor: "var(--color-border)", borderRadius: "8px", padding: "0.6rem" }} title="Download CSV" aria-label="Download CSV"><FiDownload size={18} /></button>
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
                    {renderApiChartShared(chart, chartStyle, isDark ? "#1DCD9F" : "#476EAE", isDark ? "#34D9AE" : "#6C8DC2", isDark ? "#169976" : "#355D99", textColor, gridColor, tooltipStyle)}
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

