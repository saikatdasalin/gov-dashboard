import { useEffect, useMemo, useState } from "react";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { showAppToast } from "../utils/toast";
import ChartInfoStaticTabs from "../components/ChartInfoStaticTabs";
import ChartInfoModeTabs from "../components/ChartInfoModeTabs";
import type { MinistryTab } from "../types";

interface FormState {
  title: string;
  subTitle: string;
  note: string;
  dataSource: string;
  chartType: string;
}

interface ChartBoxApiRow {
  id: number;
  title: string;
  subTitle: string;
  note: string;
  dataSource: string;
  tabEnums: string;
  chartType?: string;
}

const CHART_TYPE_OPTIONS = [
  { value: "kpi", label: "KPI Chart" },
  { value: "bar", label: "Bar Chart" },
  { value: "stacked", label: "Stacked Column Chart" },
  { value: "line", label: "Line Chart" },
  { value: "pie", label: "Pie Chart" },
  { value: "donut", label: "Donut Chart" },
  { value: "area", label: "Area Chart" },
  { value: "heatmap", label: "Heat Map" },
  { value: "radar", label: "Radar Chart" },
  { value: "composed", label: "Composed Chart" },
  { value: "treemap", label: "Treemap" },
  { value: "cumulative", label: "Cumulative Line" },
];

const TAB_ENUMS = ["INFORMATION", "HEALTH", "BUSINESS", "MEDICINE"] as const;
type ChartTabEnum = (typeof TAB_ENUMS)[number] | "BANGLADESH";
type DatasetTabKey = MinistryTab | "highlights";

const TAB_BY_ENUM: Record<ChartTabEnum, DatasetTabKey> = {
  INFORMATION: "information",
  HEALTH: "health",
  BUSINESS: "business",
  MEDICINE: "medicine",
  BANGLADESH: "highlights",
};

const makeEmptyForm = (): FormState => ({
  title: "",
  subTitle: "",
  note: "",
  dataSource: "",
  chartType: "bar",
});

const isDatasetTabKey = (value: string): value is DatasetTabKey =>
  value === "information" ||
  value === "health" ||
  value === "business" ||
  value === "medicine" ||
  value === "highlights";

async function findChartInfoById(
  baseUrl: string,
  id: number,
  preferredTabEnum: ChartTabEnum,
): Promise<ChartBoxApiRow | null> {
  const baseEnumOrder = [...TAB_ENUMS, "BANGLADESH"] as ChartTabEnum[];
  const orderedEnums: ChartTabEnum[] = [
    preferredTabEnum,
    ...baseEnumOrder.filter((tabEnum) => tabEnum !== preferredTabEnum),
  ];

  for (const tabEnum of orderedEnums) {
    const response = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/chart_box/getAllFilterByTab?tabEnums=${tabEnum}`,
    );
    if (!response.ok) continue;
    const data = (await response.json()) as ChartBoxApiRow[];
    const found = Array.isArray(data)
      ? data.find((row) => row.id === id)
      : undefined;
    if (found) return found;
  }

  return null;
}

export default function ChartInfoUpdatePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isDark } = useTheme();
  const [form, setForm] = useState<FormState>(makeEmptyForm());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const idNumber = useMemo(() => Number(id), [id]);

  const queryTab = (searchParams.get("tab") || "").toLowerCase();
  const fallbackTabKey: DatasetTabKey = isDatasetTabKey(queryTab)
    ? queryTab
    : "information";

  const preferredTabEnum = useMemo<ChartTabEnum>(() => {
    const raw = (searchParams.get("tabEnums") || "INFORMATION").toUpperCase();
    return raw === "BANGLADESH" ||
      TAB_ENUMS.includes(raw as (typeof TAB_ENUMS)[number])
      ? (raw as ChartTabEnum)
      : "INFORMATION";
  }, [searchParams]);

  const [staticTabEnum, setStaticTabEnum] =
    useState<ChartTabEnum>(preferredTabEnum);
  const [staticTabKey, setStaticTabKey] =
    useState<DatasetTabKey>(fallbackTabKey);

  const backPath = `/dataset?tab=${staticTabKey}&view=meta`;

  useEffect(() => {
    const load = async () => {
      if (!Number.isFinite(idNumber)) {
        showAppToast({ message: "Invalid chart info id.", type: "error" });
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
        const row = await findChartInfoById(
          baseUrl,
          idNumber,
          preferredTabEnum,
        );
        if (!row) {
          showAppToast({ message: "Chart info not found.", type: "error" });
          navigate(backPath);
          return;
        }

        setForm({
          title: row.title || "",
          subTitle: row.subTitle || "",
          note: row.note || "",
          dataSource: row.dataSource || "",
          chartType: row.chartType || "bar",
        });

        const resolvedEnum =
          row.tabEnums === "BANGLADESH"
            ? "BANGLADESH"
            : TAB_ENUMS.find((tabEnum) => tabEnum === row.tabEnums) ||
              "INFORMATION";
        setStaticTabEnum(resolvedEnum);
        setStaticTabKey(TAB_BY_ENUM[resolvedEnum]);
      } catch (error) {
        showAppToast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load chart info.",
          type: "error",
        });
        navigate(backPath);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [backPath, idNumber, navigate, preferredTabEnum]);

  const handleSubmit = async () => {
    if (
      !form.title.trim() ||
      !form.subTitle.trim() ||
      !form.dataSource.trim()
    ) {
      showAppToast({
        message: "Title, subtitle, and data source are required.",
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
        `${baseUrl.replace(/\/+$/, "")}/chart_box/update/${idNumber}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: form.title.trim(),
            subTitle: form.subTitle.trim(),
            note: form.note.trim(),
            dataSource: form.dataSource.trim(),
            tabEnums: staticTabEnum,
            chartType: form.chartType,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed (${response.status})`);
      }

      showAppToast({
        message: "Chart info updated successfully.",
        type: "success",
      });
      navigate(backPath);
    } catch (error) {
      showAppToast({
        message:
          error instanceof Error
            ? error.message
            : "Failed to update chart info.",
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
        <ChartInfoModeTabs tab={staticTabKey} />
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
              {t("Update Chart Info")}
            </p>
            <h1
              className="text-xl font-bold mt-1"
              style={{ color: "var(--color-text)" }}
            >
              Edit Chart Box Info
            </h1>
          </div>

          {loading ? (
            <div
              className="px-3 sm:px-4 md:px-6 py-8 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Loading chart info...
            </div>
          ) : (
            <>
              <div className="px-3 sm:px-4 md:px-6 py-4 sm:py-5 space-y-4">
                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {t("Chart Type")}
                  </label>
                  <select
                    value={form.chartType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        chartType: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: "var(--color-surface-alt)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  >
                    {CHART_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t(opt.label)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {t("Title")}
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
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
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={form.subTitle}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subTitle: e.target.value }))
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
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {t("Note")}
                  </label>
                  <textarea
                    value={form.note}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, note: e.target.value }))
                    }
                    rows={4}
                    className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: "var(--color-surface-alt)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {t("Data Source")}
                  </label>
                  <input
                    type="text"
                    value={form.dataSource}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dataSource: e.target.value,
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
              </div>

              <div
                className="px-3 sm:px-4 md:px-6 py-4 border-t flex flex-wrap justify-end gap-2"
                style={{ borderColor: "var(--color-border)" }}
              >
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--color-primary)",
                  }}
                >
                  <FiSave size={14} />
                  {submitting ? "Updating..." : "Update Chart Info"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
