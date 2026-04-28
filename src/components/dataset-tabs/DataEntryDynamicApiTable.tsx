import { useLanguage } from "../../context/LanguageContext";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import type { MinistryTab } from "../../types";
import { showAppToast } from "../../utils/toast";

type DatasetTabKey = MinistryTab | "highlights";

interface DataEntryDynamicApiTableProps {
  tab: DatasetTabKey;
}

interface DynamicValue {
  columnName: string;
  columnValue: number;
}

interface ApiDataEntryRow {
  id: number;
  category: string;
  region: string;
  label: string;
  values: DynamicValue[];
  updatedDate: string;
  chartBoxId?: number;
  chartBoxInfo?: {
    id: number;
    title?: string;
    subTitle?: string;
  };
}


type PageSizeOption = "10" | "30" | "50" | "all";

const GET_PATH_BY_TAB: Record<DatasetTabKey, string> = {
  information: "/information_broadcasting/getAll",
  health: "/health_ministry/getAll",
  business: "/business_ministry/getAll",
  medicine: "/medicine_ministry/getAll",
  highlights: "/bangladesh_highlights/getAll",
};

const RESOURCE_PATH_BY_TAB: Record<DatasetTabKey, string> = {
  information: "/information_broadcasting",
  health: "/health_ministry",
  business: "/business_ministry",
  medicine: "/medicine_ministry",
  highlights: "/bangladesh_highlights",
};

function formatDateOnly(value: string): string {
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

function formatNumber(value: number | null | undefined): string {
  if (typeof value !== "number" || Number.isNaN(value)) return "-";
  return value.toLocaleString();
}

export default function DataEntryDynamicApiTable({ tab }: DataEntryDynamicApiTableProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [rows, setRows] = useState<ApiDataEntryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterChartBox, setFilterChartBox] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>("10");
  const [deleteTarget, setDeleteTarget] = useState<ApiDataEntryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getPath = useMemo(() => GET_PATH_BY_TAB[tab], [tab]);
  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set(
          rows
            .map((row) => row.category?.trim())
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [rows],
  );
  const chartBoxOptions = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((row) => {
      const id = row.chartBoxInfo?.id ?? row.chartBoxId;
      const title = row.chartBoxInfo?.title?.trim();
      if (id != null && title) map.set(String(id), title);
    });
    return Array.from(map.entries())
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [rows]);
  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (filterCategory !== "all" && row.category !== filterCategory)
          return false;
        if (filterChartBox !== "all") {
          const id = row.chartBoxInfo?.id ?? row.chartBoxId;
          if (String(id ?? "") !== filterChartBox) return false;
        }
        return true;
      }),
    [rows, filterCategory, filterChartBox],
  );
  const dynamicColumns = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    filteredRows.forEach((row) => {
      (row.values ?? []).forEach((entry) => {
        const name = entry?.columnName?.trim();
        if (name && !seen.has(name)) {
          seen.add(name);
          ordered.push(name);
        }
      });
    });
    return ordered;
  }, [filteredRows]);
  const totalRows = filteredRows.length;
  const effectivePageSize =
    pageSize === "all" ? Math.max(totalRows, 1) : Number(pageSize);
  const totalPages = Math.max(1, Math.ceil(totalRows / effectivePageSize));
  const pageStartIndex = (page - 1) * effectivePageSize;
  const pagedRows = useMemo(
    () => filteredRows.slice(pageStartIndex, pageStartIndex + effectivePageSize),
    [filteredRows, pageStartIndex, effectivePageSize],
  );
  const pageFrom = totalRows === 0 ? 0 : pageStartIndex + 1;
  const pageTo = Math.min(pageStartIndex + effectivePageSize, totalRows);
  const baseColumnCount = 5;
  const trailingColumnCount = 2;
  const totalColumnCount =
    baseColumnCount + dynamicColumns.length + trailingColumnCount;

  const loadRows = useCallback(
    async (controller?: AbortController) => {
      const baseUrl = import.meta.env.VITE_API_URL?.trim();
      if (!baseUrl) {
        setRows([]);
        setError("VITE_API_URL is not configured in .env.");
        return;
      }

      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `${baseUrl.replace(/\/+$/, "")}${getPath}`,
          controller ? { signal: controller.signal } : undefined,
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || `Request failed (${response.status})`);
        }

        const data = (await response.json()) as ApiDataEntryRow[];
        setRows(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setRows([]);
        setError(err instanceof Error ? err.message : "Failed to load data entries.");
      } finally {
        setLoading(false);
      }
    },
    [getPath],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadRows(controller);
    return () => controller.abort();
  }, [loadRows]);

  useEffect(() => {
    setPage(1);
  }, [tab]);

  useEffect(() => {
    setFilterCategory("all");
    setFilterChartBox("all");
  }, [tab]);

  useEffect(() => {
    setPage(1);
  }, [filterCategory, filterChartBox]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;

    const baseUrl = import.meta.env.VITE_API_URL?.trim();
    if (!baseUrl) {
      showAppToast({
        message: "VITE_API_URL is not configured in .env.",
        type: "error",
      });
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(
        `${baseUrl.replace(/\/+$/, "")}${RESOURCE_PATH_BY_TAB[tab]}/${deleteTarget.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed (${response.status})`);
      }

      setDeleteTarget(null);
      showAppToast({ message: "Data entry deleted successfully.", type: "success" });
      await loadRows();
    } catch (err) {
      showAppToast({
        message: err instanceof Error ? err.message : "Failed to delete data entry.",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="rounded-2xl border p-4 mb-6"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="rounded-lg px-3 py-2 text-sm border outline-none"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
            }}
            aria-label="Filter by category"
          >
            <option value="all">{t("All Categories")}</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            value={filterChartBox}
            onChange={(event) => setFilterChartBox(event.target.value)}
            className="rounded-lg px-3 py-2 text-sm border outline-none"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
            }}
            aria-label="Filter by chart box"
          >
            <option value="all">{t("All Chart Boxes")}</option>
            {chartBoxOptions.map((box) => (
              <option key={box.id} value={box.id}>
                {box.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/dataset/data-entry/create?tab=${tab}&view=data`)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <FiPlus size={14} />
          {t("Add Entry")}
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
        <table className="w-full text-xs sm:text-sm min-w-[720px]">
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface-alt)",
              }}
            >
              <th className="text-left py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>{t("Category")}</th>
              <th className="text-left py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>{t("Chart Title")}</th>
              <th className="text-left py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>{t("Label")}</th>
              <th className="text-left py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>{t("Region")}</th>
              {dynamicColumns.map((columnName) => (
                <th
                  key={columnName}
                  className="text-right py-2.5 px-3"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t(columnName)}
                </th>
              ))}
              <th className="text-left py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>
                {t("Updated Date")}
              </th>
              <th className="text-right py-2.5 px-3" style={{ color: "var(--color-text-secondary)" }}>
                {t("Action")}
              </th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              pagedRows.map((row, index) => {
                const valueByColumn = new Map<string, number>();
                (row.values ?? []).forEach((entry) => {
                  const name = entry?.columnName?.trim();
                  if (name) valueByColumn.set(name, entry.columnValue);
                });

                return (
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
                    <td className="py-2.5 px-3" style={{ color: "var(--color-text)" }}>
                      {row.category || "-"}
                    </td>
                    <td className="py-2.5 px-3" style={{ color: "var(--color-text)" }}>
                      {row.chartBoxInfo?.title || "-"}
                    </td>
                    <td className="py-2.5 px-3" style={{ color: "var(--color-text)" }}>
                      {row.label || "-"}
                    </td>
                    <td className="py-2.5 px-3" style={{ color: "var(--color-text)" }}>
                      {row.region || "-"}
                    </td>
                    {dynamicColumns.map((columnName) => (
                      <td
                        key={columnName}
                        className="py-2.5 px-3 text-right"
                        style={{ color: "var(--color-text)" }}
                      >
                        {formatNumber(valueByColumn.get(columnName))}
                      </td>
                    ))}
                    <td className="py-2.5 px-3" style={{ color: "var(--color-text)" }}>
                      {formatDateOnly(row.updatedDate)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex justify-end items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/dataset/data-entry/update/${row.id}?tab=${tab}&view=data`,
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
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="p-2 rounded-lg border"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "#ef4444",
                          }}
                          title={t("Delete")}
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

            {!loading && rows.length === 0 && (
              <tr>
                <td
                  colSpan={totalColumnCount}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("No data entry found.")}
                </td>
              </tr>
            )}

            {!loading && rows.length > 0 && filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={totalColumnCount}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("No data entry found for this category.")}
                </td>
              </tr>
            )}

            {loading && (
              <tr>
                <td
                  colSpan={totalColumnCount}
                  className="py-4 px-3 text-center"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {t("Loading data entries...")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!loading && totalRows > 0 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
            {t("Showing")} {pageFrom}-{pageTo} {t("of")} {totalRows}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(event) => setPageSize(event.target.value as PageSizeOption)}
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
            <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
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

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-2xl border shadow-2xl p-6"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "var(--color-text)" }}>
              {t("Confirm Delete")}
            </h3>
            <p className="text-sm mt-2" style={{ color: "var(--color-text-secondary)" }}>
              {t("Are you sure you want to delete this data entry?")}
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--color-text)" }}>
              {deleteTarget.label || "Untitled"}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border text-sm"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-text)",
                }}
                disabled={deleting}
              >
                {t("No")}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg text-sm text-white"
                style={{ backgroundColor: "#dc2626" }}
                disabled={deleting}
              >
                {deleting ? t("Deleting...") : t("Yes")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
