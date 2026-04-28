import { useLanguage } from "../../context/LanguageContext";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiEdit2, FiPlus, FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import type { MinistryTab } from "../../types";

interface ChartMetaManagerProps {
  tab: MinistryTab | "highlights";
}

interface ChartBoxApiRow {
  id: number;
  title: string;
  subTitle: string;
  note: string;
  dataSource: string;
  updatedDate: string;
  tabEnums: string;
  chartType?: string;
}

const CHART_TYPE_LABELS: Record<string, string> = {
  kpi: "KPI Chart",
  bar: "Bar Chart",
  line: "Line Chart",
  pie: "Pie Chart",
  donut: "Donut Chart",
  area: "Area Chart",
  heatmap: "Heat Map",
  radar: "Radar Chart",
  composed: "Composed Chart",
  treemap: "Treemap",
  cumulative: "Cumulative Line",
  stacked: "Stacked Column Chart",
};

type PageSizeOption = "10" | "30" | "50" | "all";

const TAB_ENUM_BY_TAB: Record<MinistryTab | "highlights", string> = {
  information: "INFORMATION",
  health: "HEALTH",
  business: "BUSINESS",
  medicine: "MEDICINE",
  highlights: "BANGLADESH",
};

function formatUpdatedDate(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export default function ChartMetaManager({ tab }: ChartMetaManagerProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [rows, setRows] = useState<ChartBoxApiRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>("10");
  const tabEnum = useMemo(() => TAB_ENUM_BY_TAB[tab], [tab]);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredRows = useMemo(() => {
    if (!normalizedSearch) return rows;
    return rows.filter((row) =>
      [row.title, row.subTitle, row.note, row.dataSource]
        .map((value) => (value || "").toLowerCase())
        .some((value) => value.includes(normalizedSearch)),
    );
  }, [rows, normalizedSearch]);
  const totalRows = filteredRows.length;
  const effectivePageSize =
    pageSize === "all" ? Math.max(totalRows, 1) : Number(pageSize);
  const totalPages = Math.max(1, Math.ceil(totalRows / effectivePageSize));
  const pageStartIndex = (page - 1) * effectivePageSize;
  const pagedRows = useMemo(
    () =>
      filteredRows.slice(pageStartIndex, pageStartIndex + effectivePageSize),
    [filteredRows, pageStartIndex, effectivePageSize],
  );
  const pageFrom = totalRows === 0 ? 0 : pageStartIndex + 1;
  const pageTo = Math.min(pageStartIndex + effectivePageSize, totalRows);

  const loadRows = useCallback(
    async (controller?: AbortController) => {
      setLoading(true);
      setError("");
      try {
        const baseUrl =
          import.meta.env.VITE_API_URL?.trim() ||
          "http://103.147.56.152:8080/govtDashboard/api";
        const response = await fetch(
          `${baseUrl.replace(/\/+$/, "")}/chart_box/getAllFilterByTab?tabEnums=${tabEnum}`,
          controller ? { signal: controller.signal } : undefined,
        );

        if (!response.ok) {
          const message = await response.text();
          throw new Error(message || `Request failed (${response.status})`);
        }

        const data = (await response.json()) as ChartBoxApiRow[];
        setRows(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load chart info.",
        );
      } finally {
        setLoading(false);
      }
    },
    [tabEnum],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadRows(controller);
    return () => controller.abort();
  }, [loadRows]);

  useEffect(() => {
    setPage(1);
  }, [tabEnum]);

  useEffect(() => {
    setSearchQuery("");
  }, [tabEnum]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  return (
    <div
      className="rounded-2xl border p-3 sm:p-4 mb-4 sm:mb-6"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="relative w-full sm:w-auto sm:min-w-[280px]">
          <FiSearch
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--color-text-secondary)" }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t("Search chart info...")}
            className="w-full rounded-lg border text-sm pl-9 pr-3 py-2 outline-none"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
              backgroundColor: "var(--color-surface)",
            }}
            aria-label="Search chart info table"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            navigate(
              `/dataset/chart-info/create?tab=${tab}&tabEnums=${tabEnum}&view=meta`,
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <FiPlus size={14} />
          {t("Add Chart Info")}
        </button>
      </div>

      {error && (
        <p className="text-sm mb-3" style={{ color: "#ef4444" }}>
          {error}
        </p>
      )}

      <div
        className="overflow-x-auto rounded-xl border"
        style={{ borderColor: "var(--color-border)" }}
      >
        <table className="w-full text-xs sm:text-sm min-w-[640px]">
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface-alt)",
              }}
            >
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Title")}
              </th>
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Subtitle")}
              </th>
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Note")}
              </th>
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Data Source")}
              </th>
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Chart Type")}
              </th>
              <th
                className="text-left py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Updated Date")}
              </th>
              <th
                className="text-right py-2.5 px-3"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t("Action")}
              </th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              pagedRows.map((row, index) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: "1px solid var(--color-border)",
                    backgroundColor:
                      (pageStartIndex + index) % 2 === 0
                        ? "var(--color-surface)"
                        : "var(--color-surface-alt)",
                  }}
                >
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text)" }}
                  >
                    {row.title || "-"}
                  </td>
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {row.subTitle || "-"}
                  </td>
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {row.note || "-"}
                  </td>
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text)" }}
                  >
                    {row.dataSource || "-"}
                  </td>
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text)" }}
                  >
                    {row.chartType
                      ? CHART_TYPE_LABELS[row.chartType] || row.chartType
                      : "-"}
                  </td>
                  <td
                    className="py-2.5 px-3"
                    style={{ color: "var(--color-text)" }}
                  >
                    {formatUpdatedDate(row.updatedDate)}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex justify-end items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/dataset/chart-info/update/${row.id}?tab=${tab}&tabEnums=${row.tabEnums || tabEnum}&view=meta`,
                          )
                        }
                        className="p-2 rounded-lg border"
                        style={{
                          borderColor: "var(--color-border)",
                          color: "var(--color-text-secondary)",
                        }}
                        title={t("Edit")}
                      >
                        <FiEdit2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("No chart info found.")}
                </td>
              </tr>
            )}
            {!loading && rows.length > 0 && filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("No matching chart info found.")}
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td
                  colSpan={7}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("Loading chart info...")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!loading && totalRows > 0 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {t("Showing")} {pageFrom}-{pageTo} {t("of")} {totalRows}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(event) =>
                setPageSize(event.target.value as PageSizeOption)
              }
              className="px-2.5 py-1.5 rounded-lg border text-xs"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
                backgroundColor: "var(--color-surface)",
              }}
              aria-label="Rows per page"
            >
              <option value="10">10</option>
              <option value="30">30</option>
              <option value="50">50</option>
              <option value="all">All</option>
            </select>
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded-lg border text-xs disabled:opacity-50"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              {t("Previous")}
            </button>
            <span
              className="text-xs"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {t("Page")} {page} {t("of")} {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded-lg border text-xs disabled:opacity-50"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              {t("Next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
