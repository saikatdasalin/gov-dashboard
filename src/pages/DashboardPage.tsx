import { useEffect, useState } from "react";
import type { MinistryTab } from "../types";
import InformationTabContent from "../components/dashboard-tabs/InformationTabContent";
import HealthTabContent from "../components/dashboard-tabs/HealthTabContent";
import BusinessTabContent from "../components/dashboard-tabs/BusinessTabContent";
import MedicineTabContent from "../components/dashboard-tabs/MedicineTabContent";
import BangladeshHighlightsTabContent from "../components/dashboard-tabs/BangladeshHighlightsTabContent";
import { scoreAgainstCandidates } from "../utils/searchMatch";
import { useLanguage } from "../context/LanguageContext";

type DashboardTopTab = MinistryTab | "highlights";

const TABS: { id: DashboardTopTab; label: string }[] = [
  { id: "information", label: "Information & Broadcasting" },
  { id: "health", label: "Health Information" },
  { id: "business", label: "Business Information" },
  { id: "medicine", label: "Medicine Information" },
  { id: "highlights", label: "Bangladesh Highlights" },
];

const TAB_SEARCH_KEYWORDS: Record<DashboardTopTab, string[]> = {
  information: [
    "information broadcasting",
    "information ministry",
    "media regulation",
    "press publications hub",
    "film content statistics",
    "citizen services grievances",
    "social media public engagement",
    "fake news misinformation monitoring",
    "key indices trends over time",
    "geographic views",
    "actionable alerts insights",
    "digital information access",
    "cultural community broadcasting",
  ],
  health: [
    "health information",
    "health ministry",
    "health system overview top kpis",
    "daily patient counts",
    "hospital capacity utilization",
    "disease surveillance",
    "vaccination progress",
    "lab test summary",
    "geo insights",
    "trends over months",
    "staff distribution",
    "alerts incidents",
    "maternal child indicators",
    "emergency response trend",
  ],
  business: [
    "business information",
    "business ministry",
    "top kpis",
    "trade volume trend",
    "export composition by sector",
    "top export destinations",
    "trade balance country",
    "business registrations by sector",
    "geographical business density",
    "fdi inflows trend",
    "sme vs large enterprise share",
    "monthly export growth",
    "import composition by category",
    "commodity price monitoring",
    "port customs performance",
  ],
  medicine: [
    "medicine information",
    "medicine ministry",
    "pharma",
    "drug",
    "top health medicine kpis",
    "medicine supply demand trends",
    "top medicines by demand",
    "pharmaceutical production breakdown",
    "medicine availability by region",
    "drug safety quality issues",
    "medicine imports exports",
    "medicine price trends",
    "geo access index",
    "pharma company registry",
    "regulatory inspections compliance",
    "cold chain monitoring",
  ],
  highlights: [
    "bangladesh highlights",
    "national highlights",
    "country summary",
    "unified ministry snapshot",
    "cross ministry overview",
    "overall dashboard",
  ],
};

export default function DashboardPage({
  topicSearch = "",
  forceTab,
}: {
  topicSearch?: string;
  forceTab?: DashboardTopTab;
}) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<DashboardTopTab>("information");

  useEffect(() => {
    // When a category is selected from search, forceTab locks the tab
    if (forceTab) {
      if (forceTab !== activeTab) setActiveTab(forceTab);
      return;
    }

    const query = topicSearch.trim();
    if (!query) return;

    const scoredTabs = TABS.map(({ id, label }) => {
      const score = scoreAgainstCandidates(query, [label, ...TAB_SEARCH_KEYWORDS[id]]);
      return { id, score };
    }).sort((a, b) => b.score - a.score);

    const best = scoredTabs[0];
    const second = scoredTabs[1];
    if (!best || best.score < 110) return;

    const isAmbiguous = second && best.score - second.score < 15;
    const targetTab = isAmbiguous ? activeTab : best.id;

    if (targetTab !== activeTab) {
      setActiveTab(targetTab);
    }
  }, [topicSearch, activeTab, forceTab]);

  const handleTabClick = (tabId: DashboardTopTab) => {
    setActiveTab(tabId);
  };

  return (
    <div>
      <nav className="ministry-tabbar" aria-label="Dashboard ministry tabs">
        {TABS.map((tab, index) => (
          <div key={tab.id} className="ministry-tab-item">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`ministry-tab-trigger${activeTab === tab.id ? " active" : ""}`}
            >
              {t(tab.label)}
            </button>
            {index < TABS.length - 1 && (
              <span className="ministry-tab-separator" aria-hidden="true" />
            )}
          </div>
        ))}
      </nav>

      {activeTab === "information" && (
        <InformationTabContent sectionSearch={topicSearch} />
      )}
      {activeTab === "health" && <HealthTabContent sectionSearch={topicSearch} />}
      {activeTab === "business" && (
        <BusinessTabContent sectionSearch={topicSearch} />
      )}
      {activeTab === "medicine" && (
        <MedicineTabContent sectionSearch={topicSearch} />
      )}
      {activeTab === "highlights" && (
        <BangladeshHighlightsTabContent context="dashboard" sectionSearch={topicSearch} />
      )}
    </div>
  );
}
