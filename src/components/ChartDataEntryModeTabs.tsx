import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import type { MinistryTab } from "../types";

interface ChartDataEntryModeTabsProps {
  tab: MinistryTab | "highlights";
}

export default function ChartDataEntryModeTabs({
  tab,
}: ChartDataEntryModeTabsProps) {
  const { t } = useLanguage();
  return (
    <nav className="ministry-tabbar chartinfo-tabbar" aria-label="Data entry mode tabs">
      <div className="ministry-tab-item">
        <Link to={`/dataset?tab=${tab}&view=meta`} className="ministry-tab-trigger">
          {t("Chart Info")}
        </Link>
        <span className="ministry-tab-separator" aria-hidden="true" />
      </div>
      <div className="ministry-tab-item">
        <span className="ministry-tab-trigger active" style={{ cursor: "default" }}>
          {t("Data Entry")}
        </span>
      </div>
    </nav>
  );
}

