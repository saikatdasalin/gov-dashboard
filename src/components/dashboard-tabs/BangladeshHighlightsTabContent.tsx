import { useEffect, useState } from "react";
import { FiDownload, FiPlus, FiTable, FiTrendingUp } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { useTheme } from "../../context/ThemeContext";
import { downloadRowsAsCSV } from "../../utils/download";
import {
  type ApiCategoryPayload,
  renderApiChart as renderApiChartShared,
  resolveChartStyle,
  shouldShowCategory,
  getNumericChartRows,
  ApiDataTable,
} from "../../utils/apiChartHelpers";

type HighlightsContext = "dashboard" | "dataset";

interface BangladeshHighlightsTabContentProps {
  context: HighlightsContext;
}

type ViewMode = "chart" | "table";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article
      className="rounded-2xl border p-4"
      style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
    >
      <h3 className="text-base font-semibold mb-3" style={{ color: "var(--color-text)" }}>{title}</h3>
      {children}
    </article>
  );
}

export default function BangladeshHighlightsTabContent({
  context,
}: BangladeshHighlightsTabContentProps) {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const textColor = isDark ? "#E2E8F0" : "#1E293B";
  const gridColor = isDark ? "#334155" : "#E2E8F0";
  const palette = isDark
    ? ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61"]
    : ["#476EAE", "#5F80BA", "#355D99", "#7B97C5", "#A7B9D9"];
  const tabColor = palette[0];
  const tabColorAlt = palette[1];
  const tabColorMuted = palette[2];
  const tooltipStyle = {
    backgroundColor: isDark ? "#111827" : "#FFFFFF",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const [apiCategories, setApiCategories] = useState<ApiCategoryPayload[]>([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [viewByCategory, setViewByCategory] = useState<Record<string, ViewMode>>({});

  useEffect(() => {
    let ignore = false;
    const fetchChartData = async () => {
      setApiLoading(true);
      setApiError(null);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/bangladesh_highlights/chartData`,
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

  const setCatMode = (catKey: string, mode: ViewMode) => {
    setViewByCategory((prev) => ({ ...prev, [catKey]: mode }));
  };

  const familyCardStatus = [
    { name: "Received Family Card", value: 10450000 },
    { name: "Pending Verification", value: 1320000 },
    { name: "Left to Cover", value: 480000 },
  ];

  const canalDiggingByDivision = [
    { division: "Dhaka", completedKm: 145, leftKm: 40 },
    { division: "Chattogram", completedKm: 170, leftKm: 55 },
    { division: "Rajshahi", completedKm: 115, leftKm: 38 },
    { division: "Khulna", completedKm: 130, leftKm: 35 },
    { division: "Sylhet", completedKm: 92, leftKm: 28 },
    { division: "Barishal", completedKm: 118, leftKm: 31 },
    { division: "Rangpur", completedKm: 108, leftKm: 29 },
    { division: "Mymensingh", completedKm: 96, leftKm: 26 },
  ];

  const scholarsAllowanceStatus = [
    { name: "Allowance Received", value: 182400 },
    { name: "Pending", value: 27300 },
    { name: "Left to Enroll", value: 12100 },
  ];

  const scholarsAllowanceYearly = [
    { year: "2022", received: 142000, pending: 31000 },
    { year: "2023", received: 158000, pending: 29800 },
    { year: "2024", received: 171500, pending: 28400 },
    { year: "2025", received: 182400, pending: 27300 },
  ];

  const treePlantationByCity = [
    { city: "Dhaka", planted: 620000, targetLeft: 95000 },
    { city: "Chattogram", planted: 540000, targetLeft: 82000 },
    { city: "Rajshahi", planted: 410000, targetLeft: 73000 },
    { city: "Khulna", planted: 385000, targetLeft: 68000 },
    { city: "Sylhet", planted: 332000, targetLeft: 62000 },
    { city: "Barishal", planted: 296000, targetLeft: 51000 },
    { city: "Rangpur", planted: 308000, targetLeft: 56000 },
    { city: "Mymensingh", planted: 287000, targetLeft: 47000 },
  ];

  const treeTypeMix = [
    { name: "Fruit Trees", value: 980000 },
    { name: "Forest Trees", value: 1260000 },
    { name: "Medicinal Trees", value: 540000 },
    { name: "Roadside Trees", value: 720000 },
  ];

  return (
    <section>
      {context === "dataset" && (
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => navigate("/dataset/data-entry/create?tab=highlights&view=data")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            <FiPlus size={14} />
            Add Entry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            1. Family Card Distribution
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Received, pending, and left-to-cover households.
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie
                data={familyCardStatus}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {familyCardStatus.map((item, index) => (
                  <Cell key={item.name} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            2. Canal Digging Progress by Division
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Where canal digging has happened and what is left.
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={canalDiggingByDivision}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="division" tick={{ fill: textColor, fontSize: 10 }} />
              <YAxis tick={{ fill: textColor, fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${v.toLocaleString()} km`} />
              <Legend />
              <Bar dataKey="completedKm" stackId="a" fill={palette[0]} name="Completed (km)" />
              <Bar dataKey="leftKm" stackId="a" fill={palette[2]} name="Left (km)" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            3. Islamic Scholars Allowance
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Total received allowance versus pending and left-to-enroll scholars.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={scholarsAllowanceStatus}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label
                >
                  {scholarsAllowanceStatus.map((item, index) => (
                    <Cell key={item.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={scholarsAllowanceYearly}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="year" tick={{ fill: textColor, fontSize: 10 }} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
                <Line type="monotone" dataKey="received" stroke={palette[0]} strokeWidth={2.5} name="Received" />
                <Line type="monotone" dataKey="pending" stroke={palette[2]} strokeWidth={2.5} name="Pending" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            4. Tree Plantation by City
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Number of planted trees in each city and target left.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={treePlantationByCity}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="city" tick={{ fill: textColor, fontSize: 10 }} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
                <Bar dataKey="planted" fill={palette[1]} name="Planted" />
                <Bar dataKey="targetLeft" fill={palette[3]} name="Left" />
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={treeTypeMix}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={78}
                  label
                >
                  {treeTypeMix.map((item, index) => (
                    <Cell key={item.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      {/* ---- API-driven categories below existing mock sections ---- */}

      {apiLoading && (
        <div className="rounded-xl border p-4 mt-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>Loading Bangladesh highlights chart data from API...</p>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-300 p-4 mt-4" style={{ backgroundColor: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
          <p style={{ color: "#DC2626" }}>Unable to load API charts: {apiError}</p>
        </div>
      )}

      {!apiLoading && !apiError && apiCategories.length === 0 && (
        <div className="rounded-xl border p-4 mt-4" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
          <p style={{ color: "var(--color-text)" }}>No Bangladesh highlights chart categories available from API yet.</p>
        </div>
      )}

      {!apiLoading &&
        !apiError &&
        apiCategories
          .filter((cat) => shouldShowCategory("", cat))
          .map((category) => {
            const catKey = category.category || "api-category";
            const catMode = viewByCategory[catKey] ?? "chart";
            return (
            <div key={catKey} className="mt-6">
              <div className="mb-4">
                <div className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-alt)" }}>
                  <h3 className="text-base font-semibold tracking-tight" style={{ color: "var(--color-text)" }}>{category.category}</h3>
                </div>
                <div className="flex items-center mt-2 gap-2">
                  <button onClick={() => setCatMode(catKey, "chart")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "chart" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "chart" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "chart" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "chart" ? "12px" : "8px", padding: catMode === "chart" ? "0.75rem" : "0.6rem" }} title="Show chart" aria-label="Show chart"><FiTrendingUp size={18} /></button>
                  <button onClick={() => setCatMode(catKey, "table")} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: catMode === "table" ? "rgba(148,163,184,0.24)" : "var(--color-surface-alt)", color: "var(--color-text)", borderColor: catMode === "table" ? "rgba(100,116,139,0.45)" : "var(--color-border)", boxShadow: catMode === "table" ? "0 2px 8px rgba(0,0,0,0.08)" : "none", borderRadius: catMode === "table" ? "12px" : "8px", padding: catMode === "table" ? "0.75rem" : "0.6rem" }} title="Show table" aria-label="Show table"><FiTable size={18} /></button>
                  <button onClick={() => { const allRows = category.charts.flatMap((c) => getNumericChartRows(c.data || [])); downloadRowsAsCSV(allRows, `highlights-${catKey}`); }} className="w-10 h-10 rounded-md text-xs font-medium flex items-center justify-center border transition-all duration-150" style={{ backgroundColor: "var(--color-surface-alt)", color: "var(--color-text)", borderColor: "var(--color-border)", borderRadius: "8px", padding: "0.6rem" }} title="Download CSV" aria-label="Download CSV"><FiDownload size={18} /></button>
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
            </div>
            );
          })}
    </section>
  );
}
