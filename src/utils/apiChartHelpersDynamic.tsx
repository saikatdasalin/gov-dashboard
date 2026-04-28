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
import {
  type ApiCategoryPayload,
  type ApiChartInfo,
  type ApiChartPayload,
  type ApiChartRow,
  type TableColumn,
  type ChartStyleType,
  resolveChartStyle,
  safeLower,
  shouldShowCategory,
} from "./apiChartHelpers";

/* ------------------------------------------------------------------ */
/*  Dynamic API types                                                  */
/* ------------------------------------------------------------------ */

export type ApiDynamicValue = {
  id?: number | null;
  columnName: string;
  columnValue: number | string | null;
};

export type ApiDynamicChartRow = ApiChartRow & {
  values?: ApiDynamicValue[];
  valueResponses?: ApiDynamicValue[];
};

function getDynamicEntries(row: ApiDynamicChartRow): ApiDynamicValue[] {
  if (Array.isArray(row.valueResponses) && row.valueResponses.length > 0) {
    return row.valueResponses;
  }
  if (Array.isArray(row.values) && row.values.length > 0) {
    return row.values;
  }
  return [];
}

export type ApiDynamicChartPayload = Omit<ApiChartPayload, "data"> & {
  data: ApiDynamicChartRow[];
};

export type ApiDynamicCategoryPayload = Omit<ApiCategoryPayload, "charts"> & {
  charts: ApiDynamicChartPayload[];
};

export type {
  ApiChartInfo,
  ApiChartPayload,
  ApiCategoryPayload,
  TableColumn,
  ChartStyleType,
};
export { resolveChartStyle, shouldShowCategory, safeLower };

/* ------------------------------------------------------------------ */
/*  Dynamic row flattening                                             */
/* ------------------------------------------------------------------ */

const LEGACY_VALUE_KEYS = ["value1", "value2", "value3", "value4"];

function toNumberOrNull(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number") return Number.isNaN(value) ? null : value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

export function flattenDynamicRow(row: ApiDynamicChartRow): ApiChartRow {
  const flat: Record<string, unknown> = { ...row };
  delete flat.values;
  delete flat.valueResponses;

  LEGACY_VALUE_KEYS.forEach((key) => {
    if (flat[key] == null) delete flat[key];
  });

  getDynamicEntries(row).forEach((entry) => {
    const name = entry?.columnName?.trim();
    if (!name) return;
    const numeric = toNumberOrNull(entry.columnValue);
    if (numeric != null) flat[name] = numeric;
  });

  return flat as ApiChartRow;
}

export function flattenDynamicRows(rows: ApiDynamicChartRow[]): {
  rows: ApiChartRow[];
  seriesKeys: string[];
} {
  const flat = rows.map(flattenDynamicRow);
  const seen = new Set<string>();
  const ordered: string[] = [];

  rows.forEach((row) => {
    getDynamicEntries(row).forEach((entry) => {
      const name = entry?.columnName?.trim();
      if (!name || seen.has(name)) return;
      if (toNumberOrNull(entry.columnValue) == null) return;
      seen.add(name);
      ordered.push(name);
    });
  });

  return { rows: flat, seriesKeys: ordered };
}

function makeSeriesLabel(row: ApiDynamicChartRow, idx: number): string {
  const label = typeof row.label === "string" ? row.label.trim() : "";
  const region = typeof row.region === "string" ? row.region.trim() : "";
  if (label && region) return `${label} — ${region}`;
  return label || region || `Series ${idx + 1}`;
}

/**
 * Pivot dynamic rows so each distinct `columnName` becomes an x-axis entry
 * and each row becomes a named series keyed by its label/region.
 */
export function pivotDynamicRows(rows: ApiDynamicChartRow[]): {
  rows: ApiChartRow[];
  seriesKeys: string[];
} {
  const columnOrder: string[] = [];
  const columnSeen = new Set<string>();
  const seriesOrder: string[] = [];
  const seriesSeen = new Set<string>();

  rows.forEach((row, idx) => {
    const series = makeSeriesLabel(row, idx);
    if (!seriesSeen.has(series)) {
      seriesSeen.add(series);
      seriesOrder.push(series);
    }
    getDynamicEntries(row).forEach((entry) => {
      const name = entry?.columnName?.trim();
      if (!name) return;
      if (!columnSeen.has(name)) {
        columnSeen.add(name);
        columnOrder.push(name);
      }
    });
  });

  const pivoted: ApiChartRow[] = columnOrder.map((columnName) => {
    const entry: Record<string, unknown> = { columnName };
    rows.forEach((row, idx) => {
      const series = makeSeriesLabel(row, idx);
      const match = getDynamicEntries(row).find(
        (v) => v?.columnName?.trim() === columnName,
      );
      const numeric = match ? toNumberOrNull(match.columnValue) : null;
      if (numeric != null) entry[series] = numeric;
    });
    return entry as ApiChartRow;
  });

  return { rows: pivoted, seriesKeys: seriesOrder };
}

export function aggregateByColumnName(rows: ApiDynamicChartRow[]) {
  const sums = new Map<string, number>();
  rows.forEach((row) => {
    getDynamicEntries(row).forEach((entry) => {
      const name = entry?.columnName?.trim();
      if (!name) return;
      const numeric = toNumberOrNull(entry.columnValue);
      if (numeric == null) return;
      sums.set(name, (sums.get(name) ?? 0) + numeric);
    });
  });
  return Array.from(sums.entries()).map(([name, value]) => ({ name, value }));
}

export function buildDynamicTableColumns(
  flatRows: ApiChartRow[],
  seriesKeys: string[],
): TableColumn<ApiChartRow>[] {
  if (!flatRows.length) return [];
  const baseKeys = ["dataDate", "region", "label"].filter((k) =>
    flatRows.some((r) => r[k] != null),
  );
  const keys = [...baseKeys, ...seriesKeys];
  return keys.map((key) => ({
    header: key
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/^./, (s) => s.toUpperCase()),
    align: (baseKeys.includes(key) ? "left" : "right") as "left" | "right",
    render: (row: ApiChartRow) => {
      const value = row[key];
      if (typeof value === "number") return value.toLocaleString();
      return String(value ?? "-");
    },
  }));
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
/*  Single-item hover tooltip                                          */
/* ------------------------------------------------------------------ */

interface SingleHoverTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
    dataKey?: string | number;
    payload?: Record<string, unknown>;
  }>;
  label?: string | number;
  style?: Record<string, string>;
  textColor?: string;
}

function SingleHoverTooltip({
  active,
  payload,
  label,
  style,
  textColor,
}: SingleHoverTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const value =
    typeof item.value === "number"
      ? item.value.toLocaleString()
      : String(item.value ?? "-");
  const displayLabel = label ?? item.payload?.label ?? "";
  return (
    <div
      style={{
        ...style,
        padding: "8px 12px",
        minWidth: 120,
      }}
    >
      {displayLabel !== "" && (
        <div
          style={{
            color: textColor,
            fontSize: 11,
            opacity: 0.7,
            marginBottom: 4,
          }}
        >
          {String(displayLabel)}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: textColor,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: item.color ?? "currentColor",
          }}
        />
        <span style={{ flex: 1 }}>{item.name ?? item.dataKey ?? ""}</span>
        <span>{value}</span>
      </div>
    </div>
  );
}

function StackedHoverTooltip({
  active,
  payload,
  label,
  style,
  textColor,
}: SingleHoverTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const columnName = String(label ?? item.payload?.columnName ?? "");
  const value =
    typeof item.value === "number"
      ? item.value.toLocaleString()
      : String(item.value ?? "-");
  return (
    <div
      style={{
        ...style,
        padding: "8px 12px",
        minWidth: 140,
      }}
    >
      <div
        style={{
          color: textColor,
          fontSize: 11,
          opacity: 0.7,
          marginBottom: 4,
        }}
      >
        Column
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: textColor,
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 4,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: item.color ?? "currentColor",
          }}
        />
        <span style={{ flex: 1 }}>{columnName}</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          color: textColor,
          fontSize: 12,
        }}
      >
        <span style={{ opacity: 0.7 }}>Value</span>
        <span style={{ fontWeight: 600 }}>{value}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dynamic chart renderer                                             */
/* ------------------------------------------------------------------ */

export function renderApiChartDynamic(
  chart: ApiDynamicChartPayload,
  chartStyle: ChartStyleType,
  tabColor: string,
  _tabColorAlt: string,
  tabColorMuted: string,
  textColor: string,
  gridColor: string,
  tooltipStyle: Record<string, string>,
  isDark = false,
): ReactNode {
  const rawRows = chart.data || [];
  const { rows: data, seriesKeys } = flattenDynamicRows(rawRows);
  const PIE_PALETTE = isDark ? PIE_PALETTE_DARK : PIE_PALETTE_LIGHT;
  const TREEMAP_PALETTE = isDark ? TREEMAP_PALETTE_DARK : TREEMAP_PALETTE_LIGHT;
  const legendStyle = { color: textColor };
  const seriesPalette = PIE_PALETTE;

  if (!data.length || seriesKeys.length === 0) {
    return <p style={{ color: textColor }}>No chart data available yet.</p>;
  }

  const tooltipContent = (
    <SingleHoverTooltip style={tooltipStyle} textColor={textColor} />
  );

  /* ---------- STACKED COLUMN ---------- */
  if (chartStyle === "stacked") {
    const labelText =
      (rawRows[0] && typeof rawRows[0].label === "string"
        ? rawRows[0].label.trim()
        : "") ||
      (rawRows[0] && typeof rawRows[0].region === "string"
        ? rawRows[0].region.trim()
        : "");

    const aggregated = new Map<string, number>();
    rawRows.forEach((row) => {
      getDynamicEntries(row).forEach((entry) => {
        const name = entry?.columnName?.trim();
        if (!name) return;
        const numeric = toNumberOrNull(entry.columnValue);
        if (numeric == null) return;
        aggregated.set(name, (aggregated.get(name) ?? 0) + numeric);
      });
    });

    const seriesKey = labelText || "Value";
    const stackedData = Array.from(aggregated.entries()).map(
      ([columnName, value]) => ({
        columnName,
        [seriesKey]: value,
      }),
    );

    if (stackedData.length === 0) {
      return <p style={{ color: textColor }}>No chart data available yet.</p>;
    }

    const stackedTooltip = (
      <StackedHoverTooltip style={tooltipStyle} textColor={textColor} />
    );

    return (
      <div>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart
            data={stackedData}
            margin={{ top: 10, right: 10, left: 0, bottom: 70 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis
              dataKey="columnName"
              interval={0}
              angle={-35}
              textAnchor="end"
              height={70}
              tick={{ fill: textColor, fontSize: 11 }}
            />
            <YAxis tick={{ fill: textColor, fontSize: 11 }} />
            <Tooltip
              shared={false}
              cursor={{ fill: "rgba(148,163,184,0.08)" }}
              content={stackedTooltip}
            />
            <Bar
              dataKey={seriesKey}
              stackId="stack"
              fill={seriesPalette[0]}
              name={seriesKey}
            >
              {stackedData.map((_entry, idx) => (
                <Cell
                  key={`stacked-cell-${idx}`}
                  fill={seriesPalette[idx % seriesPalette.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        {labelText && (
          <p
            className="text-center text-xs font-medium mt-2"
            style={{ color: textColor }}
          >
            {labelText}
          </p>
        )}
      </div>
    );
  }

  /* ---------- KPI ---------- */
  if (chartStyle === "kpi") {
    const cards = rawRows
      .map((row, idx) => {
        const entry = getDynamicEntries(row)[0];
        const numeric = entry ? toNumberOrNull(entry.columnValue) : null;
        if (!entry || numeric == null) return null;
        const labelText =
          (typeof row.label === "string" && row.label.trim()) ||
          (typeof row.region === "string" && row.region.trim()) ||
          `Item ${idx + 1}`;
        return {
          label: labelText,
          columnName: entry.columnName?.trim() || "Value",
          value: numeric,
        };
      })
      .filter(
        (
          card,
        ): card is { label: string; columnName: string; value: number } =>
          card !== null,
      );

    if (cards.length === 0) {
      return <p style={{ color: textColor }}>No KPI data available yet.</p>;
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {cards.map((card, idx) => (
          <div
            key={`${card.label}-${idx}`}
            className="rounded-xl p-px shadow-sm"
            style={{
              background: isDark
                ? "linear-gradient(135deg, #1DCD9F, #169976)"
                : "linear-gradient(135deg, #476EAE, #48B3AF)",
            }}
          >
            <div
              className="rounded-[11px] px-3 py-2 flex items-center gap-2"
              style={{ backgroundColor: "var(--color-surface)" }}
            >
              <div className="basis-2/3 min-w-0">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.06em] truncate"
                  style={{ color: "var(--color-text-secondary)" }}
                  title={card.label}
                >
                  {card.label}
                </p>
                <p
                  className="text-[10px] font-medium truncate"
                  style={{ color: tabColorMuted }}
                  title={card.columnName}
                >
                  {card.columnName}
                </p>
              </div>
              <p
                className="basis-1/3 text-base font-bold text-right whitespace-nowrap truncate"
                style={{ color: textColor }}
                title={card.value.toLocaleString()}
              >
                {card.value.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* ---------- PIE ---------- */
  if (chartStyle === "pie") {
    const aggregated = aggregateByColumnName(rawRows);
    const pieData = aggregated.length
      ? aggregated
      : data.map((row) => ({
          name: String(row.label || row.region || row.dataDate || "Item"),
          value: Number(row[seriesKeys[0]] ?? 0),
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
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            outerRadius="75%"
            label={pieLabel}
            labelLine={{ stroke: textColor }}
          >
            {pieData.map((row, i) => (
              <Cell
                key={`${row.name}-${i}`}
                fill={PIE_PALETTE[i % PIE_PALETTE.length]}
              />
            ))}
          </Pie>
          <Tooltip content={tooltipContent} />
          <Legend wrapperStyle={legendStyle} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- DONUT ---------- */
  if (chartStyle === "donut") {
    const aggregated = aggregateByColumnName(rawRows);
    const donutData = aggregated.length
      ? aggregated
      : data.map((row) => ({
          name: String(row.label || row.region || row.dataDate || "Item"),
          value: Number(row[seriesKeys[0]] ?? 0),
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
              <Cell
                key={`${row.name}-${i}`}
                fill={PIE_PALETTE[i % PIE_PALETTE.length]}
              />
            ))}
          </Pie>
          <Tooltip content={tooltipContent} />
          <Legend wrapperStyle={legendStyle} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- RADAR ---------- */
  if (chartStyle === "radar") {
    const radarData = data.map((row, idx) => {
      const entry: Record<string, unknown> = {
        subject: String(row.label ?? row.region ?? `Item ${idx + 1}`),
      };
      seriesKeys.forEach((key) => {
        entry[key] = Number(row[key] ?? 0);
      });
      return entry;
    });
    return (
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={radarData} outerRadius="80%">
          <PolarGrid stroke={gridColor} />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: textColor, fontSize: 10 }}
          />
          <PolarRadiusAxis tick={{ fill: textColor, fontSize: 9 }} />
          <Tooltip content={tooltipContent} />
          {seriesKeys.map((key, idx) => (
            <Radar
              key={key}
              name={key}
              dataKey={key}
              stroke={seriesPalette[idx % seriesPalette.length]}
              fill={seriesPalette[idx % seriesPalette.length]}
              fillOpacity={0.3}
            />
          ))}
          <Legend wrapperStyle={legendStyle} />
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- TREEMAP ---------- */
  if (chartStyle === "treemap") {
    const aggregated = aggregateByColumnName(rawRows);
    const treeData = (
      aggregated.length
        ? aggregated.map((item) => ({ name: item.name, size: item.value }))
        : data.map((row, idx) => ({
            name: String(row.label || row.region || `Item ${idx + 1}`),
            size: Number(row[seriesKeys[0]] ?? 0),
          }))
    ).map((entry, idx) => ({
      ...entry,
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
            <Cell
              key={`cell-${idx}`}
              fill={TREEMAP_PALETTE[idx % TREEMAP_PALETTE.length]}
            />
          ))}
          <Tooltip content={tooltipContent} />
        </Treemap>
      </ResponsiveContainer>
    );
  }

  /* ---------- HEATMAP ---------- */
  if (chartStyle === "heatmap") {
    const aggregated = aggregateByColumnName(rawRows);
    const cells = aggregated.length
      ? aggregated
      : data.map((row) => ({
          name: String(row.region ?? row.label ?? "Region"),
          value: Number(row[seriesKeys[0]] ?? 0),
        }));
    const maxValue = Math.max(...cells.map((c) => c.value), 1);
    return (
      <div
        className="rounded-xl border p-2"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-surface-alt)",
        }}
      >
        <div className="text-sm mb-2" style={{ color: "var(--color-text)" }}>
          Column-level heatmap (value intensity)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {cells.map((cell, idx) => {
            const intensity = Math.min(cell.value / maxValue, 1);
            return (
              <div
                key={`${cell.name}-${idx}`}
                className="rounded-lg p-2 border"
                title={`${cell.name}: ${cell.value.toLocaleString()}`}
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: isDark
                    ? `rgba(29,205,159,${(0.2 + intensity * 0.6).toFixed(2)})`
                    : `rgba(71,110,174,${(0.2 + intensity * 0.6).toFixed(2)})`,
                }}
              >
                <div
                  className="text-xs font-semibold"
                  style={{ color: intensity > 0.3 ? "#fff" : textColor }}
                >
                  {cell.name}
                </div>
                <div
                  className="text-sm font-bold"
                  style={{ color: intensity > 0.3 ? "#fff" : textColor }}
                >
                  {cell.value.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------- COMPOSED ---------- */
  if (chartStyle === "composed") {
    const barKey = seriesKeys[0];
    const lineKey = seriesKeys[1] ?? seriesKeys[0];
    return (
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip
            shared={false}
            cursor={{ fill: "rgba(148,163,184,0.08)" }}
            content={tooltipContent}
          />
          <Legend wrapperStyle={legendStyle} />
          <Bar dataKey={barKey} fill={seriesPalette[0]} name={barKey} barSize={28} />
          {lineKey && lineKey !== barKey && (
            <Line
              type="monotone"
              dataKey={lineKey}
              stroke={seriesPalette[1]}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              name={lineKey}
            />
          )}
          {seriesKeys.slice(2).map((key, idx) => (
            <Bar
              key={key}
              dataKey={key}
              fill={seriesPalette[(idx + 2) % seriesPalette.length]}
              name={key}
              barSize={28}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- AREA ---------- */
  if (chartStyle === "area") {
    return (
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip
            shared={false}
            cursor={{ stroke: tabColorMuted, strokeDasharray: "3 3" }}
            content={tooltipContent}
          />
          {seriesKeys.map((key, idx) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stroke={seriesPalette[idx % seriesPalette.length]}
              fill={seriesPalette[idx % seriesPalette.length]}
              fillOpacity={0.25}
              name={key}
            />
          ))}
          <Legend wrapperStyle={legendStyle} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- CUMULATIVE ---------- */
  if (chartStyle === "cumulative") {
    const key = seriesKeys[0];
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
          <Tooltip
            shared={false}
            cursor={{ stroke: tabColorMuted, strokeDasharray: "3 3" }}
            content={tooltipContent}
          />
          <Line
            type="monotone"
            dataKey={key}
            stroke={tabColor}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            name={key}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- LINE ---------- */
  if (chartStyle === "line") {
    return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
          <YAxis tick={{ fill: textColor, fontSize: 11 }} />
          <Tooltip
            shared={false}
            cursor={{ stroke: tabColorMuted, strokeDasharray: "3 3" }}
            content={tooltipContent}
          />
          {seriesKeys.map((key, idx) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={seriesPalette[idx % seriesPalette.length]}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              name={key}
            />
          ))}
          <Legend wrapperStyle={legendStyle} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ---------- BAR (default) ---------- */
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="label" tick={{ fill: textColor, fontSize: 11 }} />
        <YAxis tick={{ fill: textColor, fontSize: 11 }} />
        <Tooltip
          shared={false}
          cursor={{ fill: "rgba(148,163,184,0.08)" }}
          content={tooltipContent}
        />
        <Legend wrapperStyle={legendStyle} />
        {seriesKeys.map((key, idx) => (
          <Bar
            key={key}
            dataKey={key}
            fill={seriesPalette[idx % seriesPalette.length]}
            name={key}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Dynamic data table                                                 */
/* ------------------------------------------------------------------ */

export function ApiDynamicDataTable({
  rows,
}: {
  rows: ApiDynamicChartRow[];
}) {
  const { rows: flatRows, seriesKeys } = flattenDynamicRows(rows);
  const columns = buildDynamicTableColumns(flatRows, seriesKeys);
  if (!flatRows.length)
    return <p style={{ color: "var(--color-text)" }}>No data.</p>;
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
          {flatRows.map((row, index) => (
            <tr
              key={`row-${index}`}
              style={{
                borderBottom: "1px solid var(--color-border)",
                backgroundColor:
                  index % 2 === 0
                    ? "var(--color-surface)"
                    : "var(--color-surface-alt)",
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

export function getDynamicRowsForDownload(
  rows: ApiDynamicChartRow[],
): ApiChartRow[] {
  return flattenDynamicRows(rows).rows;
}
