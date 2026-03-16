import { useCallback, useEffect, useState } from "react";
import type { IconType } from "react-icons";
import type {
  MinistryTab,
  DatasetFilter,
  TimestampFilter,
  FilterType,
  ChartDataPoint,
  DatasetEntry,
} from "../../types";
import { getMinistryDataset } from "../../utils/storage";
import FilterBar from "../FilterBar";
import ChartPanel from "../ChartPanel";
import KPICard from "../KPICard";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

interface TabKPI {
  label: string;
  icon: IconType;
  change: string;
  isPositive?: boolean;
}

interface ChartTitles {
  trend: string;
  comparison: string;
  distribution: string;
  heat: string;
}

interface MinistryTabContentProps {
  tab: MinistryTab;
  overviewTitle: string;
  overviewDescription: string;
  focusAreas: string[];
  kpis: TabKPI[];
  chartTitles: ChartTitles;
}

function filterByTimestamp(
  entries: DatasetEntry[],
  filter: TimestampFilter,
): DatasetEntry[] {
  if (filter === "yearly") return entries;
  if (entries.length === 0) return [];

  const latestEntry = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )[0];
  const latestDate = new Date(latestEntry.date);

  if (filter === "monthly") {
    return entries.filter((entry) => {
      const entryDate = new Date(entry.date);
      return (
        entryDate.getFullYear() === latestDate.getFullYear() &&
        entryDate.getMonth() === latestDate.getMonth()
      );
    });
  }

  const sixMonthsAgo = new Date(
    latestDate.getFullYear(),
    latestDate.getMonth() - 5,
    1,
  );

  return entries.filter((entry) => {
    const entryDate = new Date(entry.date);
    return entryDate >= sixMonthsAgo && entryDate <= latestDate;
  });
}

function toChartData(entries: DatasetEntry[]): ChartDataPoint[] {
  return entries.map((entry) => ({
    name: entry.label,
    value: entry.value,
    value2: entry.value2,
    value3: entry.value3,
  }));
}

export default function MinistryTabContent({
  tab,
  overviewTitle,
  overviewDescription,
  focusAreas,
  kpis,
  chartTitles,
}: MinistryTabContentProps) {
  const [filterType, setFilterType] = useState<FilterType>("dataset");
  const [datasetFilter, setDatasetFilter] = useState<DatasetFilter>("Section");
  const [timestampFilter, setTimestampFilter] =
    useState<TimestampFilter>("yearly");
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const loadData = useCallback(() => {
    const dataset = getMinistryDataset(tab);
    let filtered = dataset.entries;

    if (filterType === "dataset") {
      filtered = filtered.filter((entry) => entry.category === datasetFilter);
    } else {
      filtered = filterByTimestamp(filtered, timestampFilter);
    }

    setChartData(toChartData(filtered));
  }, [tab, filterType, datasetFilter, timestampFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handler = () => loadData();
    window.addEventListener("storage-updated", handler);
    return () => window.removeEventListener("storage-updated", handler);
  }, [loadData]);

  const dataset = getMinistryDataset(tab);
  const totalEntries = dataset.entries.length;
  const derivedValues = [
    chartData.reduce((sum, item) => sum + item.value, 0),
    chartData.length > 0
      ? Math.round(
          chartData.reduce((sum, item) => sum + (item.value2 || 0), 0) /
            chartData.length,
        )
      : 0,
    totalEntries,
    chartData.reduce((sum, item) => sum + (item.value3 || 0), 0),
  ];

  const lineData = chartData.slice(0, 12);
  const barData = chartData.slice(0, 8);
  const pieData = chartData.slice(0, 6);
  const heatData = chartData.slice(0, 12);

  return (
    <div>
      <div
        className="rounded-2xl border p-5 mb-6"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(29,205,159,0.12), rgba(22,153,118,0.08))"
            : "linear-gradient(135deg, rgba(71,110,174,0.1), rgba(72,179,175,0.08))",
          borderColor: "var(--color-border)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: "var(--color-primary)" }}
        >
          {t("Bangladesh Context")}
        </p>
        <h2 className="text-lg font-bold mb-2" style={{ color: "var(--color-text)" }}>
          {overviewTitle}
        </h2>
        <p className="text-sm mb-4" style={{ color: "var(--color-text-secondary)" }}>
          {overviewDescription}
        </p>
        <div className="flex flex-wrap gap-2">
          {focusAreas.map((area) => (
            <span
              key={area}
              className="px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{
                backgroundColor: isDark
                  ? "rgba(29,205,159,0.2)"
                  : "rgba(71,110,174,0.14)",
                color: "var(--color-primary)",
              }}
            >
              {area}
            </span>
          ))}
        </div>
      </div>

      <FilterBar
        filterType={filterType}
        datasetFilter={datasetFilter}
        timestampFilter={timestampFilter}
        onFilterTypeChange={setFilterType}
        onDatasetFilterChange={setDatasetFilter}
        onTimestampFilterChange={setTimestampFilter}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi, index) => (
          <KPICard
            key={kpi.label}
            title={kpi.label}
            value={derivedValues[index] || 0}
            change={kpi.change}
            isPositive={kpi.isPositive ?? true}
            icon={kpi.icon}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ChartPanel
          title={chartTitles.trend}
          data={lineData}
          chartType="line"
          chartId={`${tab}-line`}
        />
        <ChartPanel
          title={chartTitles.comparison}
          data={barData}
          chartType="bar"
          chartId={`${tab}-bar`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartPanel
          title={chartTitles.distribution}
          data={pieData}
          chartType="pie"
          chartId={`${tab}-pie`}
        />
        <ChartPanel
          title={chartTitles.heat}
          data={heatData}
          chartType="heatmap"
          chartId={`${tab}-heat`}
        />
      </div>
    </div>
  );
}
