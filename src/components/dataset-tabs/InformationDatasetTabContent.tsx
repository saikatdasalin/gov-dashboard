import { useLanguage } from "../../context/LanguageContext";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { MinistryTab } from "../../types";
import ChartMetaManager from "./ChartMetaManager";
// import DataEntryApiTable from "./DataEntryApiTable";
import DataEntryDynamicApiTable from "./DataEntryDynamicApiTable";

const TAB: MinistryTab = "information";
const DATASET_VIEWS = [
  { id: "meta" as const, label: "Chart Info" },
  { id: "data" as const, label: "Data Entry" },
];

export default function InformationDatasetTabContent() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const resolvedView = searchParams.get("view") === "data" ? "data" : "meta";
  const [activeView, setActiveView] = useState<"meta" | "data">(resolvedView);

  useEffect(() => {
    setActiveView(resolvedView);
  }, [resolvedView]);

  const handleViewChange = (nextView: "meta" | "data") => {
    setActiveView(nextView);
    const next = new URLSearchParams(searchParams);
    next.set("tab", TAB);
    next.set("view", nextView);
    setSearchParams(next, { replace: true });
  };

  return (
    <div>
      <nav className="ministry-tabbar" aria-label="Information dataset tabs">
        {DATASET_VIEWS.map((view, index) => (
          <div key={view.id} className="ministry-tab-item">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === view.id}
              onClick={() => handleViewChange(view.id)}
              className={`ministry-tab-trigger${activeView === view.id ? " active" : ""}`}
            >
              {t(view.label)}
            </button>
            {index < DATASET_VIEWS.length - 1 && (
              <span className="ministry-tab-separator" aria-hidden="true" />
            )}
          </div>
        ))}
      </nav>

      {activeView === "meta" && <ChartMetaManager tab={TAB} />}
      {activeView === "data" && <DataEntryDynamicApiTable tab={TAB} />}
    </div>
  );
}

