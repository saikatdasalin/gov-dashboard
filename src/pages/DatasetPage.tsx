import { useEffect, useMemo, useState } from "react";
import type { MinistryTab } from "../types";
import InformationDatasetTabContent from "../components/dataset-tabs/InformationDatasetTabContent";
import HealthDatasetTabContent from "../components/dataset-tabs/HealthDatasetTabContent";
import BusinessDatasetTabContent from "../components/dataset-tabs/BusinessDatasetTabContent";
import MedicineDatasetTabContent from "../components/dataset-tabs/MedicineDatasetTabContent";
import BangladeshHighlightsDatasetTabContent from "../components/dataset-tabs/BangladeshHighlightsDatasetTabContent";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

type DatasetTopTab = MinistryTab | "highlights";



const isDatasetTopTab = (value: string | null): value is DatasetTopTab =>
  value === "information" ||
  value === "health" ||
  value === "business" ||
  value === "medicine" ||
  value === "highlights";

export default function DatasetPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const TABS: { id: DatasetTopTab; label: string }[] = [
    { id: "information", label: t("Information & Broadcasting") },
    { id: "health", label: t("Health Ministry") },
    { id: "business", label: t("Business Ministry") },
    { id: "medicine", label: t("Medicine Ministry") },
    { id: "highlights", label: t("Bangladesh Highlights") },
  ];
  const paramTab = searchParams.get("tab");
  const resolvedTab = useMemo<DatasetTopTab>(
    () => (isDatasetTopTab(paramTab) ? paramTab : "information"),
    [paramTab],
  );
  const [activeTab, setActiveTab] = useState<DatasetTopTab>(resolvedTab);

  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab]);

  const handleTabChange = (tabId: DatasetTopTab) => {
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    next.set("tab", tabId);
    if (!next.get("view")) {
      next.set("view", "meta");
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <div>
      <nav className="ministry-tabbar" aria-label="Dataset ministry tabs">
        {TABS.map((tab, index) => (
          <div key={tab.id} className="ministry-tab-item">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`ministry-tab-trigger${activeTab === tab.id ? " active" : ""}`}
            >
              {tab.label}
            </button>
            {index < TABS.length - 1 && (
              <span className="ministry-tab-separator" aria-hidden="true" />
            )}
          </div>
        ))}
      </nav>

      {activeTab === "information" && <InformationDatasetTabContent />}
      {activeTab === "health" && <HealthDatasetTabContent />}
      {activeTab === "business" && <BusinessDatasetTabContent />}
      {activeTab === "medicine" && <MedicineDatasetTabContent />}
      {activeTab === "highlights" && <BangladeshHighlightsDatasetTabContent />}
    </div>
  );
}
