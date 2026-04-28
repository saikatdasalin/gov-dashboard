import { type ReactNode } from "react";
import {
  Area,
  AreaChart,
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
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Shared API types                                                   */
/* ------------------------------------------------------------------ */

export type ApiChartRow = {
  dataDate: string;
  region: string;
  label: string;
  value1?: number;
  value2?: number;
  value3?: number;
  value4?: number;
  [key: string]: unknown;
};

export type ApiChartInfo = {
  createdBy: string | null;
  createdDate: string;
  updatedBy: string | null;
  updatedDate: string;
  isActive: boolean;
  id: number;
  chartBox: string | null;
  title: string;
  subTitle: string;
  note: string;
  dataSource: string;
  tabEnums: string;
  chartType?: string;
};

export type ApiChartPayload = {
  title: string;
  chartBoxInfo: ApiChartInfo;
  data: ApiChartRow[];
};

export type ApiCategoryPayload = {
  category: string;
  charts: ApiChartPayload[];
};

export interface TableColumn<T> {
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Chart style detection                                              */
/* ------------------------------------------------------------------ */

const CHART_STYLES = [
  "bar",
  "line",
  "pie",
  "area",
  "heatmap",
  "cumulative",
  "radar",
  "composed",
  "donut",
  "treemap",
  "kpi",
  "stacked",
  "table",
] as const;

export type ChartStyleType = (typeof CHART_STYLES)[number];

export function safeLower(value: unknown) {
  return typeof value === "string" ? value.toLowerCase() : "";
}

export function getChartStyle(title?: string): ChartStyleType {
  const t = safeLower(title);
  if (t.includes("heatmap") || t.includes("heat map")) return "heatmap";
  if (t.includes("radar") || t.includes("spider")) return "radar";
  if (t.includes("donut") || t.includes("doughnut")) return "donut";
  if (t.includes("treemap") || t.includes("tree map")) return "treemap";
  if (t.includes("composed") || t.includes("combo") || t.includes("mixed"))
    return "composed";
  if (t.includes("stacked bar") || t.includes("bar")) return "bar";
  if (t.includes("cumulative") || (t.includes("line") && t.includes("cum")))
    return "cumulative";
  if (t.includes("pie")) return "pie";
  if (t.includes("area") || t.includes("progress")) return "area";
  if (t.includes("line") || t.includes("trend")) return "line";
  return "bar";
}

/**
 * Assign a varied chart style to each chart in a category based on its index,
 * so that not all charts default to the same type.
 */
const VARIED_STYLES: ChartStyleType[] = [
  "bar",
  "line",
  "pie",
  "area",
  "composed",
  "radar",
  "donut",
  "treemap",
];

export function resolveChartStyle(
  chart: ApiChartPayload,
  indexInCategory: number,
): ChartStyleType {
  // Prioritize explicit chartType from API if available
  const apiChartType = safeLower(chart.chartBoxInfo?.chartType);
  if (apiChartType && CHART_STYLES.includes(apiChartType as ChartStyleType)) {
    return apiChartType as ChartStyleType;
  }

  const titleBased = getChartStyle(
    chart.title || chart.chartBoxInfo?.title,
  );
  if (titleBased !== "bar") return titleBased;
  // If title didn't hint at a specific type, cycle through varied styles
  return VARIED_STYLES[indexInCategory % VARIED_STYLES.length];
}

/* ------------------------------------------------------------------ */
/*  Data helpers                                                       */
/* ------------------------------------------------------------------ */

export function getSeriesKeys(row: ApiChartRow) {
  const keys = Object.keys(row).filter(
    (k) => k.startsWith("value") || k === "reports" || k === "count",
  );
  return keys.length > 0
    ? keys
    : Object.keys(row).filter((k) => typeof row[k] === "number");
}

export function getNumericChartRows(rows: ApiChartRow[]) {
  return rows.map((r) => {
    const typed: Record<string, unknown> = { ...r };
    Object.entries(r).forEach(([k, v]) => {
      if (typeof v === "string" && !Number.isNaN(Number(v)))
        typed[k] = Number(v);
    });
    return typed as ApiChartRow;
  });
}

export function buildDataTableColumns(rows: ApiChartRow[]): TableColumn<ApiChartRow>[] {
  if (!rows.length) return [];
  const sample = rows[0];
  const keys = Object.keys(sample);
  return keys.map((key) => ({
    header: key
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/^./, (s) => s.toUpperCase()),
    align: (["dataDate", "label", "region"].includes(key)
      ? "left"
      : "right") as "left" | "right",
    render: (row: ApiChartRow) => {
      const value = row[key];
      if (typeof value === "number") return value.toLocaleString();
      return String(value ?? "-");
    },
  }));
}

export function shouldShowCategory(query: string, category: ApiCategoryPayload) {
  if (!query) return true;
  const lowered = safeLower(query);
  const categoryText = [
    category.category,
    ...(category.charts || []).flatMap((chart) => [
      chart.title,
      chart.chartBoxInfo?.title,
      chart.chartBoxInfo?.subTitle,
      chart.chartBoxInfo?.note,
      chart.chartBoxInfo?.dataSource,
    ]),
  ].join(" ");
  return safeLower(categoryText).includes(lowered);
}

/* ------------------------------------------------------------------ */
/*  Colors                                                             */
/* ------------------------------------------------------------------ */

const PIE_PALETTE_LIGHT = [
  "#60A5FA",
  "#FB923C",
  "#4ADE80",
  "#C084FC",
  "#F87171",
  "#22D3EE",
  "#FACC15",
  "#F472B6",
];
const PIE_PALETTE_DARK = [
  "#93C5FD",
  "#FDBA74",
  "#86EFAC",
  "#D8B4FE",
  "#FCA5A5",
  "#67E8F9",
  "#FDE68A",
  "#F9A8D4",
];
const TREEMAP_PALETTE_LIGHT = PIE_PALETTE_LIGHT;
const TREEMAP_PALETTE_DARK = PIE_PALETTE_DARK;

/* ------------------------------------------------------------------ */
/*  Chart renderer                                                     */
/* ------------------------------------------------------------------ */

export function renderApiChart(
  chart: ApiChartPayload,
  chartStyle: ChartStyleType,
  tabColor: string,
  _tabColorAlt: string,
  _tabColorMuted: string,
  textColor: string,
  gridColor: string,
  tooltipStyle: Record<string, string>,
  isDark = false,
): ReactNode {
  const data = getNumericChartRows(chart.data || []);
  const seriesKeys = data.length ? getSeriesKeys(data[0]) : [];
  const PIE_PALETTE = isDark ? PIE_PALETTE_DARK : PIE_PALETTE_LIGHT;
  const TREEMAP_PALETTE = isDark ? TREEMAP_PALETTE_DARK : TREEMAP_PALETTE_LIGHT;
  const legendStyle = { color: textColor };

  if (!data.length) {
    return <p style={{ color: textColor }}>No chart data available yet.</p>;
  }

  /* ---------- PIE ---------- */
  if (chartStyle === "pie") {
    const pieData = data.map((row) => ({
      name: row.label || row.region || row.dataDate || "Item",
      value: Number(row.value1 ?? row.value2 ?? row.value3 ?? 0),
    }));
    const pieTotal = pieData.reduce((sum, item) => sum + (item.value || 0), 0);
    const pieLabel = (entry: { value?: number }) => {
      const value = entry.value ?? 0;
      const pct = pieTotal > 0 ? (value / pieTotal) * 100 : 0;
      return `${value.toLocaleString()} (${pct.toFixed(1)}%)`;
    };
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={pieData} dataKey="value" nameKey="name" outerRadius="75%" label={pieLabel} labelLine={{ stroke: textColor }}>
            {pieData.map((row, i) => (
              <Cell key={`${row.name}-${i}`} fill={PIE_PALETTE[i % PIE_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Legend wrapperStyle={legendStyle} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- DONUT ---------- */
  if (chartStyle === "donut") {
    const donutData = data.map((row) => ({
      name: row.label || row.region || row.dataDate || "Item",
      value: Number(row.value1 ?? row.value2 ?? row.value3 ?? 0),
    }));
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={donutData}
            dataKey="value"
            nameKey="name"
            innerRadius="45%"
            outerRadius="75%"
            label={{ fill: textColor }}
            paddingAngle={3}
          >
            {donutData.map((row, i) => (
              <Cell key={`${row.name}-${i}`} fill={PIE_PALETTE[i % PIE_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Legend wrapperStyle={legendStyle} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- RADAR ---------- */
  if (chartStyle === "radar") {
    const radarData = data.map((row) => ({
      subject: row.label || row.region || "Item",
      value: Number(row.value1 ?? 0),
      value2: Number(row.value2 ?? 0),
    }));
    return (
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={radarData} outerRadius="80%">
          <PolarGrid stroke={gridColor} />
          <PolarAngleAxis dataKey="subject" tick={{ fill: textColor, fontSize: 10 }} />
          <PolarRadiusAxis tick={{ fill: textColor, fontSize: 9 }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Radar
            name="Value 1"
            dataKey="value"
            stroke={PIE_PALETTE[0]}
            fill={PIE_PALETTE[0]}
            fillOpacity={0.35}
          />
          {radarData.some((r) => r.value2 > 0) && (
            <Radar
              name="Value 2"
              dataKey="value2"
              stroke={PIE_PALETTE[1]}
              fill={PIE_PALETTE[1]}
              fillOpacity={0.2}
            />
          )}
          <Legend wrapperStyle={legendStyle} />
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- TREEMAP ---------- */
  if (chartStyle === "treemap") {
    const treeData = data.map((row, idx) => ({
      name: row.label || row.region || `Item ${idx + 1}`,
      size: Number(row.value1 ?? row.value2 ?? 0),
      fill: TREEMAP_PALETTE[idx % TREEMAP_PALETTE.length],
    }));
    return (
      <ResponsiveContainer width="100%" height={280}>
        <Treemap
          data={treeData}
          dataKey="size"
          nameKey="name"
          stroke="var(--color-border)"
          fill={tabColor}
        >
          {treeData.map((_entry, idx) => (
            <Cell key={`cell-${idx}`} fill={TREEMAP_PALETTE[idx % TREEMAP_PALETTE.length]} />
          ))}
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value: number) => value.toLocaleString()}
          />
        </Treemap>
      </ResponsiveContainer>
    );
  }

  /* ---------- HEATMAP ---------- */
  if (chartStyle === "heatmap") {
    const maxValue = Math.max(...data.map((row) => Number(row.value1 ?? 0)), 1);
    return (
      <div
        className="rounded-xl border p-2"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-surface-alt)",
        }}
      >
        <div className="text-sm mb-2" style={{ color: "var(--color-text)" }}>
          Region-level heatmap (value intensity)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {data.map((row, idx) => {
            const region = row.region ?? row.label ?? "Region";
            const val = Number(row.value1 ?? row.value2 ?? row.value3 ?? 0);
            const intensity = Math.min(val / maxValue, 1);
            return (
              <div
                key={`${region}-${idx}`}
                className="rounded-lg p-2 border"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: isDark
                    ? `rgba(29,205,159,${(0.2 + intensity * 0.6).toFixed(2)})`
                    : `rgba(71,110,174,${(0.2 + intensity * 0.6).toFixed(2)})`,
                }}
              >
                <div className="text-xs font-semibold" style={{ color: intensity > 0.3 ? "#fff" : textColor }}>
                  {region}
                </div>
                <div className="text-sm font-bold" style={{ color: intensity > 0.3 ? "#fff" : textColor }}>
                  {val.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------- COMPOSED (Bar + Line combo) ---------- */
  if (chartStyle === "composed") {
    const barKey = seriesKeys[0] || "value1";
    const lineKey = seriesKeys[1] || seriesKeys[0] || "value1";
    return (
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Legend wrapperStyle={legendStyle} />
          <Bar dataKey={barKey} fill={PIE_PALETTE[0]} name={barKey} barSize={28} />
          <Line
            type="monotone"
            dataKey={lineKey}
            stroke={PIE_PALETTE[1]}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            name={lineKey}
          />
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- AREA ---------- */
  if (chartStyle === "area") {
    const areaKey = seriesKeys[0] || "value1";
    return (
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Area type="monotone" dataKey={areaKey} stroke={PIE_PALETTE[0]} fill={PIE_PALETTE[0]} fillOpacity={0.35} />
          {seriesKeys.length > 1 && (
            <Area
              type="monotone"
              dataKey={seriesKeys[1]}
              stroke={PIE_PALETTE[1]}
              fill={PIE_PALETTE[1]}
              fillOpacity={0.25}
            />
          )}
          <Legend wrapperStyle={legendStyle} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- CUMULATIVE LINE ---------- */
  if (chartStyle === "cumulative") {
    const key = seriesKeys[0] || "value1";
    let running = 0;
    const cumulativeData = data.map((row) => {
      running += Number(row[key] ?? 0);
      return { ...row, [key]: running };
    });
    return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={cumulativeData}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Line type="monotone" dataKey={key} stroke={tabColor} strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- LINE ---------- */
  if (chartStyle === "line") {
    const lineKey = seriesKeys[0] || "value1";
    return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
          <Line type="monotone" dataKey={lineKey} stroke={PIE_PALETTE[0]} strokeWidth={2.5} dot={{ r: 3 }} />
          {seriesKeys.length > 1 && (
            <Line
              type="monotone"
              dataKey={seriesKeys[1]}
              stroke={PIE_PALETTE[1]}
              strokeWidth={2}
              dot={{ r: 2 }}
              strokeDasharray="5 3"
            />
          )}
          <Legend wrapperStyle={legendStyle} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- BAR (default) ---------- */
  const barKeys = seriesKeys.length ? seriesKeys : ["value1", "value2", "value3"];
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
        <Legend wrapperStyle={legendStyle} />
        {barKeys.map((key, idx) => (
          <Bar key={key} dataKey={key} fill={PIE_PALETTE[idx % PIE_PALETTE.length]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Generic data table for API rows                                    */
/* ------------------------------------------------------------------ */

export function ApiDataTable({ rows }: { rows: ApiChartRow[] }) {
  const columns = buildDataTableColumns(rows);
  if (!rows.length) return <p style={{ color: "var(--color-text)" }}>No data.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--color-border)" }}>
      <table className="w-full text-sm">
        <thead>
          <tr
            style={{
              borderBottom: "1px solid var(--color-border)",
              backgroundColor: "var(--color-surface-alt)",
            }}
          >
            {columns.map((col) => (
              <th
                key={col.header}
                className={`py-2.5 px-3 font-semibold ${col.align === "right" ? "text-right" : "text-left"}`}
                style={{ color: "var(--color-text-secondary)" }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={`row-${index}`}
              style={{
                borderBottom: "1px solid var(--color-border)",
                backgroundColor: index % 2 === 0 ? "var(--color-surface)" : "var(--color-surface-alt)",
              }}
            >
              {columns.map((col) => (
                <td
                  key={col.header}
                  className={`py-2.5 px-3 ${col.align === "right" ? "text-right" : "text-left"}`}
                  style={{ color: "var(--color-text)" }}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
