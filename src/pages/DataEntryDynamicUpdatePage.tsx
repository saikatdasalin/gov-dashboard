import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiPlus, FiSave, FiTrash2 } from "react-icons/fi";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ChartDataEntryModeTabs from "../components/ChartDataEntryModeTabs";
import ChartInfoStaticTabs from "../components/ChartInfoStaticTabs";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import type { MinistryTab } from "../types";
import { showAppToast } from "../utils/toast";

type DatasetTabKey = MinistryTab | "highlights";
type ChartTabEnum =
  | "INFORMATION"
  | "HEALTH"
  | "BUSINESS"
  | "MEDICINE"
  | "BANGLADESH";

interface ChartBoxApiRow {
  id: number;
  title: string;
  subTitle?: string;
  chartType?: string;
}

const CHART_TYPE_LABELS: Record<string, string> = {
  kpi: "KPI Chart",
  bar: "Bar Chart",
  stacked: "Stacked Column Chart",
  line: "Line Chart",
  pie: "Pie Chart",
  donut: "Donut Chart",
  area: "Area Chart",
  heatmap: "Heat Map",
  radar: "Radar Chart",
  composed: "Composed Chart",
  treemap: "Treemap",
  cumulative: "Cumulative Line",
};

const SINGLE_VALUE_CHART_TYPES = new Set(["kpi", "pie", "donut"]);
const SINGLE_LABEL_CHART_TYPES = new Set(["stacked"]);

const formatChartBoxLabel = (box: ChartBoxApiRow, fallback: string): string => {
  const title = box.title || fallback;
  const key = (box.chartType || "").trim().toLowerCase();
  const typeLabel = CHART_TYPE_LABELS[key] || (key ? box.chartType : "");
  return typeLabel ? `${title} (${typeLabel})` : title;
};

interface DynamicValueApiField {
  id?: number | null;
  columnName: string;
  columnValue: number;
}

interface DynamicLabelApiField {
  id?: number | null;
  label: string;
  values?: DynamicValueApiField[];
}

interface DataEntryApiRow {
  id: number;
  category: string;
  region: string;
  label?: string;
  values?: DynamicValueApiField[];
  labels?: DynamicLabelApiField[];
  chartBoxId?: number;
  chartBoxInfo?: {
    id: number;
  };
}

interface DynamicValueField {
  columnName: string;
  columnValue: string;
}

interface DynamicLabelGroup {
  label: string;
  values: DynamicValueField[];
}

interface FormState {
  category: string;
  region: string;
  labels: DynamicLabelGroup[];
  chartBoxId: string;
}

const TAB_ENUM_BY_TAB: Record<DatasetTabKey, ChartTabEnum> = {
  information: "INFORMATION",
  health: "HEALTH",
  business: "BUSINESS",
  medicine: "MEDICINE",
  highlights: "BANGLADESH",
};

const TAB_BY_ENUM: Record<ChartTabEnum, DatasetTabKey> = {
  INFORMATION: "information",
  HEALTH: "health",
  BUSINESS: "business",
  MEDICINE: "medicine",
  BANGLADESH: "highlights",
};

const GET_PATH_BY_TAB: Record<DatasetTabKey, string> = {
  information: "/information_broadcasting/getAll",
  health: "/health_ministry/getAll",
  business: "/business_ministry/getAll",
  medicine: "/medicine_ministry/getAll",
  highlights: "/bangladesh_highlights/getAll",
};

const UPDATE_PATH_BY_TAB: Record<DatasetTabKey, string> = {
  information: "/information_broadcasting/update",
  health: "/health_ministry/update",
  business: "/business_ministry/update",
  medicine: "/medicine_ministry/update",
  highlights: "/bangladesh_highlights/update",
};

const TAB_LABEL_BY_TAB: Record<DatasetTabKey, string> = {
  information: "Information & Broadcasting",
  health: "Health Information",
  business: "Business Information",
  medicine: "Medicine Information",
  highlights: "Bangladesh Highlights",
};

const isDatasetTabKey = (value: string): value is DatasetTabKey =>
  value === "information" ||
  value === "health" ||
  value === "business" ||
  value === "medicine" ||
  value === "highlights";

const makeEmptyValueField = (): DynamicValueField => ({
  columnName: "",
  columnValue: "",
});

const makeEmptyLabelGroup = (): DynamicLabelGroup => ({
  label: "",
  values: [makeEmptyValueField()],
});

const makeEmptyForm = (): FormState => ({
  category: "",
  region: "",
  labels: [makeEmptyLabelGroup()],
  chartBoxId: "",
});

function mapApiValuesToFields(
  values: DynamicValueApiField[] | undefined,
): DynamicValueField[] {
  if (!Array.isArray(values) || values.length === 0) {
    return [makeEmptyValueField()];
  }
  return values.map((v) => ({
    columnName: v?.columnName ?? "",
    columnValue:
      typeof v?.columnValue === "number" && !Number.isNaN(v.columnValue)
        ? String(v.columnValue)
        : "",
  }));
}

function deriveLabelGroups(row: DataEntryApiRow): DynamicLabelGroup[] {
  if (Array.isArray(row.labels) && row.labels.length > 0) {
    return row.labels.map((group) => ({
      label: group?.label ?? "",
      values: mapApiValuesToFields(group?.values),
    }));
  }
  if (Array.isArray(row.values) && row.values.length > 0) {
    return [
      {
        label: row.label ?? "",
        values: mapApiValuesToFields(row.values),
      },
    ];
  }
  return [
    {
      label: row.label ?? "",
      values: [makeEmptyValueField()],
    },
  ];
}

export default function DataEntryDynamicUpdatePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isDark } = useTheme();
  const [form, setForm] = useState<FormState>(makeEmptyForm());
  const [chartBoxes, setChartBoxes] = useState<ChartBoxApiRow[]>([]);
  const [existingCategories, setExistingCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryWrapperRef = useRef<HTMLDivElement>(null);
  const [chartBoxDropdownOpen, setChartBoxDropdownOpen] = useState(false);
  const [chartBoxSearch, setChartBoxSearch] = useState("");
  const chartBoxWrapperRef = useRef<HTMLDivElement>(null);

  const idNumber = useMemo(() => Number(id), [id]);

  const staticTabKey = useMemo<DatasetTabKey>(() => {
    const tabParam = (searchParams.get("tab") || "").toLowerCase();
    if (isDatasetTabKey(tabParam)) return tabParam;

    const enumParam = (searchParams.get("tabEnums") || "").toUpperCase();
    if (
      enumParam === "INFORMATION" ||
      enumParam === "HEALTH" ||
      enumParam === "BUSINESS" ||
      enumParam === "MEDICINE" ||
      enumParam === "BANGLADESH"
    ) {
      return TAB_BY_ENUM[enumParam as ChartTabEnum];
    }

    return "information";
  }, [searchParams]);

  const staticTabEnum = TAB_ENUM_BY_TAB[staticTabKey];
  const backPath = `/dataset?tab=${staticTabKey}&view=data`;

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      if (!Number.isFinite(idNumber)) {
        showAppToast({ message: "Invalid data entry id.", type: "error" });
        navigate(backPath);
        return;
      }

      const baseUrl = import.meta.env.VITE_API_URL?.trim();
      if (!baseUrl) {
        showAppToast({
          message: "VITE_API_URL is not configured in .env.",
          type: "error",
        });
        navigate(backPath);
        return;
      }

      setLoading(true);
      try {
        const [chartBoxResponse, listResponse] = await Promise.all([
          fetch(
            `${baseUrl.replace(/\/+$/, "")}/chart_box/getAllFilterByTab?tabEnums=${staticTabEnum}`,
            { signal: controller.signal },
          ),
          fetch(
            `${baseUrl.replace(/\/+$/, "")}${GET_PATH_BY_TAB[staticTabKey]}`,
            {
              signal: controller.signal,
            },
          ),
        ]);

        if (!chartBoxResponse.ok) {
          const errorText = await chartBoxResponse.text();
          throw new Error(
            errorText || `Request failed (${chartBoxResponse.status})`,
          );
        }
        if (!listResponse.ok) {
          const errorText = await listResponse.text();
          throw new Error(
            errorText || `Request failed (${listResponse.status})`,
          );
        }

        const chartBoxData =
          (await chartBoxResponse.json()) as ChartBoxApiRow[];
        const chartBoxRows = Array.isArray(chartBoxData) ? chartBoxData : [];
        setChartBoxes(chartBoxRows);

        const listData = (await listResponse.json()) as DataEntryApiRow[];
        const rows = Array.isArray(listData) ? listData : [];

        const categories = Array.from(
          new Set(
            rows
              .map((r) => r.category?.trim())
              .filter((c): c is string => Boolean(c)),
          ),
        ).sort((a, b) => a.localeCompare(b));
        setExistingCategories(categories);

        const found = rows.find((row) => row.id === idNumber);
        if (!found) {
          showAppToast({ message: "Data entry not found.", type: "error" });
          navigate(backPath);
          return;
        }

        const selectedChartBoxId =
          found.chartBoxInfo?.id ?? found.chartBoxId ?? chartBoxRows[0]?.id;

        setForm({
          category: found.category || "",
          region: found.region || "",
          labels: deriveLabelGroups(found),
          chartBoxId: selectedChartBoxId ? String(selectedChartBoxId) : "",
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        showAppToast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load data entry.",
          type: "error",
        });
        navigate(backPath);
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [backPath, idNumber, navigate, staticTabEnum, staticTabKey]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        categoryWrapperRef.current &&
        !categoryWrapperRef.current.contains(e.target as Node)
      ) {
        setCategoryDropdownOpen(false);
      }
      if (
        chartBoxWrapperRef.current &&
        !chartBoxWrapperRef.current.contains(e.target as Node)
      ) {
        setChartBoxDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCategories = useMemo(() => {
    const query = form.category.trim().toLowerCase();
    if (!query) return existingCategories;
    return existingCategories.filter((cat) =>
      cat.toLowerCase().includes(query),
    );
  }, [form.category, existingCategories]);

  const filteredChartBoxes = useMemo(() => {
    const query = chartBoxSearch.trim().toLowerCase();
    if (!query) return chartBoxes;
    return chartBoxes.filter((box) => {
      const title = (box.title || "").toLowerCase();
      const subTitle = (box.subTitle || "").toLowerCase();
      return title.includes(query) || subTitle.includes(query);
    });
  }, [chartBoxSearch, chartBoxes]);

  const selectedChartBox = useMemo(() => {
    if (!form.chartBoxId) return undefined;
    return chartBoxes.find((box) => String(box.id) === form.chartBoxId);
  }, [form.chartBoxId, chartBoxes]);

  const selectedChartBoxLabel = useMemo(() => {
    if (!selectedChartBox) return "";
    return formatChartBoxLabel(selectedChartBox, "Untitled Chart Box");
  }, [selectedChartBox]);

  const restrictSingleValue = useMemo(() => {
    const type = (selectedChartBox?.chartType || "").trim().toLowerCase();
    return SINGLE_VALUE_CHART_TYPES.has(type);
  }, [selectedChartBox]);

  const restrictSingleLabel = useMemo(() => {
    const type = (selectedChartBox?.chartType || "").trim().toLowerCase();
    return SINGLE_LABEL_CHART_TYPES.has(type);
  }, [selectedChartBox]);

  useEffect(() => {
    if (!restrictSingleValue) return;
    setForm((prev) => {
      let changed = false;
      const labels = prev.labels.map((group) => {
        if (group.values.length > 1) {
          changed = true;
          return { ...group, values: group.values.slice(0, 1) };
        }
        return group;
      });
      return changed ? { ...prev, labels } : prev;
    });
  }, [restrictSingleValue]);

  useEffect(() => {
    if (!restrictSingleLabel) return;
    setForm((prev) => {
      if (prev.labels.length <= 1) return prev;
      return { ...prev, labels: prev.labels.slice(0, 1) };
    });
  }, [restrictSingleLabel]);

  const handleAddLabelGroup = () => {
    setForm((prev) => ({
      ...prev,
      labels: [...prev.labels, makeEmptyLabelGroup()],
    }));
  };

  const handleRemoveLabelGroup = (labelIndex: number) => {
    setForm((prev) => ({
      ...prev,
      labels:
        prev.labels.length > 1
          ? prev.labels.filter((_, i) => i !== labelIndex)
          : prev.labels,
    }));
  };

  const handleLabelChange = (labelIndex: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      labels: prev.labels.map((group, i) =>
        i === labelIndex ? { ...group, label: value } : group,
      ),
    }));
  };

  const handleAddValueField = (labelIndex: number) => {
    setForm((prev) => ({
      ...prev,
      labels: prev.labels.map((group, i) =>
        i === labelIndex
          ? { ...group, values: [...group.values, makeEmptyValueField()] }
          : group,
      ),
    }));
  };

  const handleRemoveValueField = (labelIndex: number, valueIndex: number) => {
    setForm((prev) => ({
      ...prev,
      labels: prev.labels.map((group, i) =>
        i === labelIndex
          ? {
              ...group,
              values:
                group.values.length > 1
                  ? group.values.filter((_, j) => j !== valueIndex)
                  : group.values,
            }
          : group,
      ),
    }));
  };

  const handleValueFieldChange = (
    labelIndex: number,
    valueIndex: number,
    key: keyof DynamicValueField,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      labels: prev.labels.map((group, i) =>
        i === labelIndex
          ? {
              ...group,
              values: group.values.map((field, j) =>
                j === valueIndex ? { ...field, [key]: value } : field,
              ),
            }
          : group,
      ),
    }));
  };

  const handleSubmit = async () => {
    if (
      !form.category.trim() ||
      !form.region.trim() ||
      !form.chartBoxId
    ) {
      showAppToast({
        message: "Category, region, and chart box are required.",
        type: "error",
      });
      return;
    }

    const chartBoxId = Number(form.chartBoxId);
    if (Number.isNaN(chartBoxId)) {
      showAppToast({
        message: "Chart box id must be a valid number.",
        type: "error",
      });
      return;
    }

    const labelsPayload: {
      label: string;
      values: { columnName: string; columnValue: number }[];
    }[] = [];
    for (let i = 0; i < form.labels.length; i++) {
      const group = form.labels[i];
      const labelText = group.label.trim();
      const trimmedValues = group.values
        .map((v) => ({
          columnName: v.columnName.trim(),
          columnValue: v.columnValue.trim(),
        }))
        .filter((v) => v.columnName || v.columnValue);

      const hasContent = labelText !== "" || trimmedValues.length > 0;
      if (!hasContent) continue;

      if (!labelText) {
        showAppToast({
          message: `Label #${i + 1} is missing a name.`,
          type: "error",
        });
        return;
      }
      if (trimmedValues.length === 0) {
        showAppToast({
          message: `Label "${labelText}" needs at least one value field.`,
          type: "error",
        });
        return;
      }
      for (const v of trimmedValues) {
        if (!v.columnName) {
          showAppToast({
            message: `Each value field in "${labelText}" requires a column name.`,
            type: "error",
          });
          return;
        }
        if (!v.columnValue || Number.isNaN(Number(v.columnValue))) {
          showAppToast({
            message: `Value for "${v.columnName}" in "${labelText}" must be a valid number.`,
            type: "error",
          });
          return;
        }
      }

      labelsPayload.push({
        label: labelText,
        values: trimmedValues.map((v) => ({
          columnName: v.columnName,
          columnValue: Number(v.columnValue),
        })),
      });
    }

    if (labelsPayload.length === 0) {
      showAppToast({
        message: "At least one label with values is required.",
        type: "error",
      });
      return;
    }

    const baseUrl = import.meta.env.VITE_API_URL?.trim();
    if (!baseUrl) {
      showAppToast({
        message: "VITE_API_URL is not configured in .env.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `${baseUrl.replace(/\/+$/, "")}${UPDATE_PATH_BY_TAB[staticTabKey]}/${idNumber}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: idNumber,
            category: form.category.trim(),
            region: form.region.trim(),
            chartBoxId,
            labels: labelsPayload,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed (${response.status})`);
      }

      showAppToast({
        message: "Data entry updated successfully.",
        type: "success",
      });
      navigate(backPath);
    } catch (error) {
      showAppToast({
        message:
          error instanceof Error
            ? error.message
            : "Failed to update data entry.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="max-w-5xl mx-auto">
        <ChartInfoStaticTabs activeEnum={staticTabEnum} />
        <ChartDataEntryModeTabs tab={staticTabKey} />
        <button
          type="button"
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm mb-4"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-text)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          <FiArrowLeft size={14} />
          {t("Back")}
        </button>

        <div
          className="rounded-2xl border shadow-sm overflow-hidden"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="px-3 sm:px-4 md:px-6 py-4 sm:py-5 border-b"
            style={{
              borderColor: "var(--color-border)",
              background: isDark
                ? "linear-gradient(135deg, rgba(29,205,159,0.15), rgba(22,153,118,0.12))"
                : "linear-gradient(135deg, rgba(71,110,174,0.1), rgba(72,179,175,0.08))",
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--color-primary)" }}
            >
              {t("Update Data Entry")}
            </p>
            <h1
              className="text-xl font-bold mt-1"
              style={{ color: "var(--color-text)" }}
            >
              {TAB_LABEL_BY_TAB[staticTabKey]} Data Input
            </h1>
          </div>

          {loading ? (
            <div
              className="px-3 sm:px-4 md:px-6 py-8 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Loading data entry...
            </div>
          ) : (
            <>
              <div className="px-3 sm:px-4 md:px-6 py-4 sm:py-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div ref={categoryWrapperRef} className="relative">
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {t("Category")}
                    </label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(event) => {
                        setForm((prev) => ({
                          ...prev,
                          category: event.target.value,
                        }));
                        setCategoryDropdownOpen(true);
                      }}
                      onFocus={() => setCategoryDropdownOpen(true)}
                      placeholder={t("Select or type a new category")}
                      className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                      style={{
                        backgroundColor: "var(--color-surface-alt)",
                        borderColor: "var(--color-border)",
                        color: "var(--color-text)",
                      }}
                    />
                    {categoryDropdownOpen && filteredCategories.length > 0 && (
                      <div
                        className="absolute z-10 left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl border shadow-lg"
                        style={{
                          backgroundColor: "var(--color-surface)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        {filteredCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({ ...prev, category: cat }));
                              setCategoryDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:opacity-80"
                            style={{
                              color: "var(--color-text)",
                              backgroundColor:
                                form.category === cat
                                  ? "var(--color-surface-alt)"
                                  : "transparent",
                              borderBottom: "1px solid var(--color-border)",
                            }}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div ref={chartBoxWrapperRef} className="relative">
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {t("Chart Box")}
                    </label>
                    <input
                      type="text"
                      value={
                        chartBoxDropdownOpen
                          ? chartBoxSearch
                          : selectedChartBoxLabel
                      }
                      onChange={(event) => {
                        setChartBoxSearch(event.target.value);
                        setChartBoxDropdownOpen(true);
                      }}
                      onFocus={() => {
                        setChartBoxSearch("");
                        setChartBoxDropdownOpen(true);
                      }}
                      placeholder={
                        chartBoxes.length === 0
                          ? t("No chart box available")
                          : t("Search chart boxes...")
                      }
                      className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                      style={{
                        backgroundColor: "var(--color-surface-alt)",
                        borderColor: "var(--color-border)",
                        color: "var(--color-text)",
                      }}
                      disabled={chartBoxes.length === 0}
                    />
                    {chartBoxDropdownOpen && filteredChartBoxes.length > 0 && (
                      <div
                        className="absolute z-10 left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl border shadow-lg"
                        style={{
                          backgroundColor: "var(--color-surface)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        {filteredChartBoxes.map((box) => (
                          <button
                            key={box.id}
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({
                                ...prev,
                                chartBoxId: String(box.id),
                              }));
                              setChartBoxSearch("");
                              setChartBoxDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:opacity-80"
                            style={{
                              color: "var(--color-text)",
                              backgroundColor:
                                form.chartBoxId === String(box.id)
                                  ? "var(--color-surface-alt)"
                                  : "transparent",
                              borderBottom: "1px solid var(--color-border)",
                            }}
                          >
                            {formatChartBoxLabel(box, t("Untitled Chart Box"))}
                          </button>
                        ))}
                      </div>
                    )}
                    {chartBoxDropdownOpen &&
                      filteredChartBoxes.length === 0 &&
                      chartBoxSearch.trim() && (
                        <div
                          className="absolute z-10 left-0 right-0 mt-1 rounded-xl border shadow-lg px-3 py-2 text-sm"
                          style={{
                            backgroundColor: "var(--color-surface)",
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          {t("No matching chart box found")}
                        </div>
                      )}
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {t("Region")}
                  </label>
                  <input
                    type="text"
                    value={form.region}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        region: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: "var(--color-surface-alt)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      className="block text-xs font-medium"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {t("Labels")}
                    </label>
                    {!restrictSingleLabel && (
                      <button
                        type="button"
                        onClick={handleAddLabelGroup}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                        style={{ backgroundColor: "var(--color-primary)" }}
                      >
                        <FiPlus size={12} />
                        {t("Add Label")}
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    {(restrictSingleLabel
                      ? form.labels.slice(0, 1)
                      : form.labels
                    ).map((group, labelIndex) => (
                      <div
                        key={labelIndex}
                        className="rounded-xl border p-4 space-y-3"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-surface-alt)",
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <label
                              className="block text-[11px] font-medium mb-1"
                              style={{ color: "var(--color-text-secondary)" }}
                            >
                              {t("Label")} #{labelIndex + 1}
                            </label>
                            <input
                              type="text"
                              value={group.label}
                              onChange={(event) =>
                                handleLabelChange(
                                  labelIndex,
                                  event.target.value,
                                )
                              }
                              placeholder={t("e.g. Q1 2025")}
                              className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                              style={{
                                backgroundColor: "var(--color-surface)",
                                borderColor: "var(--color-border)",
                                color: "var(--color-text)",
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveLabelGroup(labelIndex)}
                            disabled={form.labels.length <= 1}
                            className="mt-[22px] p-2.5 rounded-lg border disabled:opacity-40"
                            style={{
                              borderColor: "var(--color-border)",
                              color: "#ef4444",
                              backgroundColor: "var(--color-surface)",
                            }}
                            title={t("Remove label")}
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <span
                            className="text-[11px] font-medium"
                            style={{ color: "var(--color-text-secondary)" }}
                          >
                            {t("Values")}
                          </span>
                          {!restrictSingleValue && (
                            <button
                              type="button"
                              onClick={() => handleAddValueField(labelIndex)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border"
                              style={{
                                borderColor: "var(--color-border)",
                                color: "var(--color-primary)",
                                backgroundColor: "var(--color-surface)",
                              }}
                            >
                              <FiPlus size={11} />
                              {t("Add Field")}
                            </button>
                          )}
                        </div>

                        <div className="space-y-3">
                          {(restrictSingleValue
                            ? group.values.slice(0, 1)
                            : group.values
                          ).map((field, valueIndex) => (
                            <div
                              key={valueIndex}
                              className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end"
                            >
                              <div>
                                <label
                                  className="block text-[11px] font-medium mb-1"
                                  style={{
                                    color: "var(--color-text-secondary)",
                                  }}
                                >
                                  {t("Column Name")}
                                </label>
                                <input
                                  type="text"
                                  value={field.columnName}
                                  onChange={(event) =>
                                    handleValueFieldChange(
                                      labelIndex,
                                      valueIndex,
                                      "columnName",
                                      event.target.value,
                                    )
                                  }
                                  placeholder={t("e.g. GDP")}
                                  className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                                  style={{
                                    backgroundColor: "var(--color-surface)",
                                    borderColor: "var(--color-border)",
                                    color: "var(--color-text)",
                                  }}
                                />
                              </div>

                              <div>
                                <label
                                  className="block text-[11px] font-medium mb-1"
                                  style={{
                                    color: "var(--color-text-secondary)",
                                  }}
                                >
                                  {t("Column Value")}
                                </label>
                                <input
                                  type="number"
                                  value={field.columnValue}
                                  onChange={(event) =>
                                    handleValueFieldChange(
                                      labelIndex,
                                      valueIndex,
                                      "columnValue",
                                      event.target.value,
                                    )
                                  }
                                  className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                                  style={{
                                    backgroundColor: "var(--color-surface)",
                                    borderColor: "var(--color-border)",
                                    color: "var(--color-text)",
                                  }}
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveValueField(
                                    labelIndex,
                                    valueIndex,
                                  )
                                }
                                disabled={group.values.length <= 1}
                                className="p-2.5 rounded-lg border disabled:opacity-40"
                                style={{
                                  borderColor: "var(--color-border)",
                                  color: "#ef4444",
                                  backgroundColor: "var(--color-surface)",
                                }}
                                title={t("Remove field")}
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className="px-3 sm:px-4 md:px-6 py-4 border-t flex flex-wrap justify-end gap-2"
                style={{ borderColor: "var(--color-border)" }}
              >
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || chartBoxes.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--color-primary)",
                  }}
                >
                  <FiSave size={14} />
                  {submitting ? "Updating..." : "Update Data Entry"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
