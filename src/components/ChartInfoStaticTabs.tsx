import type { MinistryTab } from "../types";
import { useLanguage } from "../context/LanguageContext";

type DatasetTabKey = MinistryTab | "highlights";
type ChartTabEnum =
  | "INFORMATION"
  | "HEALTH"
  | "BUSINESS"
  | "MEDICINE"
  | "BANGLADESH";

const TAB_ITEMS: Array<{
  id: DatasetTabKey;
  label: string;
  enumValue: ChartTabEnum;
}> = [
  { id: "information", label: "Information & Broadcasting", enumValue: "INFORMATION" },
  { id: "health", label: "Health Information", enumValue: "HEALTH" },
  { id: "business", label: "Business Information", enumValue: "BUSINESS" },
  { id: "medicine", label: "Medicine Information", enumValue: "MEDICINE" },
  { id: "highlights", label: "Bangladesh Highlights", enumValue: "BANGLADESH" },
];

interface ChartInfoStaticTabsProps {
  activeEnum: ChartTabEnum;
}

export default function ChartInfoStaticTabs({ activeEnum }: ChartInfoStaticTabsProps) {
  const { t } = useLanguage();
  return (
    <nav className="ministry-tabbar chartinfo-tabbar" aria-label="Chart info tab context">
      {TAB_ITEMS.map((tab, index) => (
        <div key={tab.id} className="ministry-tab-item">
          <span
            className={`ministry-tab-trigger${tab.enumValue === activeEnum ? " active" : ""}`}
            style={{ cursor: "default" }}
          >
            {t(tab.label)}
          </span>
          {index < TAB_ITEMS.length - 1 && (
            <span className="ministry-tab-separator" aria-hidden="true" />
          )}
        </div>
      ))}
    </nav>
  );
}
