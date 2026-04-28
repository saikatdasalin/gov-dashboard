import { useMemo, useState } from "react";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import type { MinistryTab } from "../types";
import { showAppToast } from "../utils/toast";
import ChartInfoStaticTabs from "../components/ChartInfoStaticTabs";
import ChartInfoModeTabs from "../components/ChartInfoModeTabs";

interface FormState {
  title: string;
  subTitle: string;
  note: string;
  dataSource: string;
  chartType: string;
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

type DatasetTabKey = MinistryTab | "highlights";
type ChartTabEnum =
  | "INFORMATION"
  | "HEALTH"
  | "BUSINESS"
  | "MEDICINE"
  | "BANGLADESH";

const TAB_ENUM_BY_TAB: Record<DatasetTabKey, ChartTabEnum> = {
  information: "INFORMATION",
  health: "HEALTH",
  business: "BUSINESS",
  medicine: "MEDICINE",
  highlights: "BANGLADESH",
};

const TAB_LABEL_BY_TAB: Record<DatasetTabKey, string> = {
  information: "Information & Broadcasting",
  health: "Health Information",
  business: "Business Information",
  medicine: "Medicine Information",
  highlights: "Bangladesh Highlights",
};

const TAB_BY_ENUM: Record<ChartTabEnum, DatasetTabKey> = {
  INFORMATION: "information",
  HEALTH: "health",
  BUSINESS: "business",
  MEDICINE: "medicine",
  BANGLADESH: "highlights",
};

const isDatasetTabKey = (value: string): value is DatasetTabKey =>
  value === "information" ||
  value === "health" ||
  value === "business" ||
  value === "medicine" ||
  value === "highlights";

const makeEmptyForm = (): FormState => ({
  title: "",
  subTitle: "",
  note: "",
  dataSource: "",
  chartType: "bar",
});

export default function ChartInfoCreatePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isDark } = useTheme();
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
  const [form, setForm] = useState<FormState>(makeEmptyForm());
  const [submitting, setSubmitting] = useState(false);

  const selectedTabLabel = TAB_LABEL_BY_TAB[staticTabKey];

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
        `${baseUrl.replace(/\/+$/, "")}/chart_box/create`,
        {
          method: "POST",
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
        message: "Chart info added successfully.",
        type: "success",
      });
      navigate(`/dataset?tab=${staticTabKey}&view=meta`);
    } catch (error) {
      showAppToast({
        message:
          error instanceof Error
            ? error.message
            : "Failed to create chart info.",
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
          onClick={() => navigate(`/dataset?tab=${staticTabKey}&view=meta`)}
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
              {t("Add Chart Info")}
            </p>
            <h1
              className="text-xl font-bold mt-1"
              style={{ color: "var(--color-text)" }}
            >
              Create Chart Box Info
            </h1>
            <p
              className="text-sm mt-1"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Selected Tab: {selectedTabLabel} ({staticTabEnum})
            </p>
          </div>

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
                  setForm((prev) => ({ ...prev, chartType: e.target.value }))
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
                  setForm((prev) => ({ ...prev, dataSource: e.target.value }))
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
              {submitting ? t("Submitting...") : t("Create Chart Info")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
