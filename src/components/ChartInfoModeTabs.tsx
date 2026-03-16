import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import type { MinistryTab } from "../types";

interface ChartInfoModeTabsProps {
  tab: MinistryTab | "highlights";
}

export default function ChartInfoModeTabs({ tab }: ChartInfoModeTabsProps) {
  const { t } = useLanguage();
  return (
    <nav className="ministry-tabbar chartinfo-tabbar" aria-label="Chart info mode tabs">
      <div className="ministry-tab-item">
        <span className="ministry-tab-trigger active" style={{ cursor: "default" }}>
          {t("Chart Info")}
        </span>
        <span className="ministry-tab-separator" aria-hidden="true" />
      </div>
      <div className="ministry-tab-item">
        <Link to={`/dataset?tab=${tab}&view=data`} className="ministry-tab-trigger">
          {t("Data Entry")}
        </Link>
      </div>
    </nav>
  );
}
