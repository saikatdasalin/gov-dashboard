import { useEffect, useMemo, useState } from "react";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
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
  subTitle: string;
}

interface FormState {
  category: string;
  region: string;
  label: string;
  value1: string;
  value2: string;
  value3: string;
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

const POST_PATH_BY_TAB: Record<DatasetTabKey, string> = {
  information: "/information_broadcasting/create",
  health: "/health_ministry/create",
  business: "/business_ministry/create",
  medicine: "/medicine_ministry/create",
  highlights: "/bangladesh_highlights/create",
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

const makeEmptyForm = (): FormState => ({
  category: "",
  region: "",
  label: "",
  value1: "",
  value2: "",
  value3: "",
  chartBoxId: "",
});

export default function DataEntryCreatePage() {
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
  const [chartBoxes, setChartBoxes] = useState<ChartBoxApiRow[]>([]);
  const [loadingBoxes, setLoadingBoxes] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadChartBoxes = async () => {
      const baseUrl = import.meta.env.VITE_API_URL?.trim();
      if (!baseUrl) {
        setChartBoxes([]);
        setLoadError("VITE_API_URL is not configured in .env.");
        return;
      }

      setLoadingBoxes(true);
      setLoadError("");
      try {
        const response = await fetch(
          `${baseUrl.replace(/\/+$/, "")}/chart_box/getAllFilterByTab?tabEnums=${staticTabEnum}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || `Request failed (${response.status})`);
        }

        const data = (await response.json()) as ChartBoxApiRow[];
        const nextRows = Array.isArray(data) ? data : [];
        setChartBoxes(nextRows);
        setForm((prev) => {
          if (
            prev.chartBoxId &&
            nextRows.some((row) => String(row.id) === prev.chartBoxId)
          ) {
            return prev;
          }
          return {
            ...prev,
            chartBoxId: nextRows[0] ? String(nextRows[0].id) : "",
          };
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setChartBoxes([]);
        setLoadError(
          error instanceof Error ? error.message : "Failed to load chart boxes.",
        );
      } finally {
        setLoadingBoxes(false);
      }
    };

    loadChartBoxes();
    return () => controller.abort();
  }, [staticTabEnum]);

  const handleSubmit = async () => {
    if (
      !form.category.trim() ||
      !form.region.trim() ||
      !form.label.trim() ||
      !form.chartBoxId
    ) {
      showAppToast({
        message: "Category, region, label, and chart box are required.",
        type: "error",
      });
      return;
    }

    const value1 = Number(form.value1);
    const value2 = form.value2.trim() ? Number(form.value2) : 0;
    const value3 = form.value3.trim() ? Number(form.value3) : 0;
    const chartBoxId = Number(form.chartBoxId);

    if (
      Number.isNaN(value1) ||
      Number.isNaN(value2) ||
      Number.isNaN(value3) ||
      Number.isNaN(chartBoxId)
    ) {
      showAppToast({
        message: "Value fields and chart box id must be valid numbers.",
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
        `${baseUrl.replace(/\/+$/, "")}${POST_PATH_BY_TAB[staticTabKey]}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            category: form.category.trim(),
            region: form.region.trim(),
            label: form.label.trim(),
            value1,
            value2,
            value3,
            chartBoxId,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed (${response.status})`);
      }

      showAppToast({ message: "Data entry added successfully.", type: "success" });
      navigate(`/dataset?tab=${staticTabKey}&view=data`);
    } catch (error) {
      showAppToast({
        message: error instanceof Error ? error.message : "Failed to add data entry.",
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
          onClick={() => navigate(`/dataset?tab=${staticTabKey}&view=data`)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm mb-4"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-text)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          <FiArrowLeft size={14} />{t("Back")}</button>

        <div
          className="rounded-2xl border shadow-sm overflow-hidden"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="px-6 py-5 border-b"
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
            >{t("Add Data Entry")}</p>
            <h1 className="text-xl font-bold mt-1" style={{ color: "var(--color-text)" }}>
              {TAB_LABEL_BY_TAB[staticTabKey]} Data Input
            </h1>
          </div>

          <div className="px-6 py-5 space-y-4">
            {loadError && (
              <p className="text-sm" style={{ color: "#ef4444" }}>
                {loadError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: "var(--color-text-secondary)" }}
                >{t("Category")}</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, category: event.target.value }))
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
                >{t("Region")}</label>
                <input
                  type="text"
                  value={form.region}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, region: event.target.value }))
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

            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--color-text-secondary)" }}
              >{t("Label")}</label>
              <input
                type="text"
                value={form.label}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, label: event.target.value }))
                }
                className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                style={{
                  backgroundColor: "var(--color-surface-alt)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text)",
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: "var(--color-text-secondary)" }}
                >{t("Value 1")}</label>
                <input
                  type="number"
                  value={form.value1}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, value1: event.target.value }))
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
                >{t("Value 2")}</label>
                <input
                  type="number"
                  value={form.value2}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, value2: event.target.value }))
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
                >{t("Value 3")}</label>
                <input
                  type="number"
                  value={form.value3}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, value3: event.target.value }))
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

            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--color-text-secondary)" }}
              >{t("Chart Box")}</label>
              <select
                value={form.chartBoxId}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, chartBoxId: event.target.value }))
                }
                className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
                style={{
                  backgroundColor: "var(--color-surface-alt)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text)",
                }}
                disabled={loadingBoxes || chartBoxes.length === 0}
              >
                {chartBoxes.length === 0 ? (
                  <option value="">
                    {loadingBoxes ? t("Loading chart boxes...") : t("No chart box available")}
                  </option>
                ) : (
                  chartBoxes.map((box) => (
                    <option key={box.id} value={box.id}>
                      {box.title || t("Untitled Chart Box")}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div
            className="px-6 py-4 border-t flex justify-end"
            style={{ borderColor: "var(--color-border)" }}
          >
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || loadingBoxes || chartBoxes.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
              }}
            >
              <FiSave size={14} />
              {submitting ? t("Submitting...") : t("Create Data Entry")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
