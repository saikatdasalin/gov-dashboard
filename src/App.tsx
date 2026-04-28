import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./App.css";
import { ThemeProvider } from "./context/ThemeContext";
import Sidebar from "./components/Sidebar";
import AppToastHost from "./components/AppToastHost";
import DashboardPage from "./pages/DashboardPage";
import DatasetPage from "./pages/DatasetPage";
import ChartInfoCreatePage from "./pages/ChartInfoCreatePage";
import ChartInfoUpdatePage from "./pages/ChartInfoUpdatePage";
import DataEntryDynamicUpdatePage from "./pages/DataEntryDynamicUpdatePage";
import { useTheme } from "./context/ThemeContext";
import { useLanguage } from "./context/LanguageContext";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { FiMoon, FiSearch, FiSun, FiX } from "react-icons/fi";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import type { ApiCategoryPayload } from "./utils/apiChartHelpers";
import DataEntryDynamicCreatePage from "./pages/DataEntryDynamicCreatePage";

type DashboardTopTab = "information" | "health" | "business" | "medicine" | "highlights";

interface CategorySearchItem {
  category: string;
  tab: DashboardTopTab;
  tabLabel: string;
}

const CATEGORY_ENDPOINTS: { tab: DashboardTopTab; tabLabel: string; path: string }[] = [
  { tab: "information", tabLabel: "Information & Broadcasting", path: "/information_broadcasting/chartData" },
  { tab: "health", tabLabel: "Health Information", path: "/health_ministry/chartData" },
  { tab: "business", tabLabel: "Business Information", path: "/business_ministry/chartData" },
  { tab: "medicine", tabLabel: "Medicine Information", path: "/medicine_ministry/chartData" },
  { tab: "highlights", tabLabel: "Bangladesh Highlights", path: "/bangladesh_highlights/chartData" },
];

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDatasetRoute = location.pathname.startsWith("/dataset");
  const isChartInfoCreatePage =
    location.pathname === "/dataset/chart-info/create";
  const isChartInfoUpdatePage = location.pathname.startsWith(
    "/dataset/chart-info/update/",
  );
  const isDataEntryCreatePage =
    location.pathname === "/dataset/data-entry/create";
  const isDataEntryUpdatePage = location.pathname.startsWith(
    "/dataset/data-entry/update/",
  );
  const isChartInfoFormPage = isChartInfoCreatePage || isChartInfoUpdatePage;
  const isDataEntryFormPage = isDataEntryCreatePage || isDataEntryUpdatePage;
  const isFormPage = isChartInfoFormPage || isDataEntryFormPage;
  const activeMenu: "dashboard" | "dataset" = isDatasetRoute
    ? "dataset"
    : "dashboard";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dashboardTopicQuery, setDashboardTopicQuery] = useState("");
  const [dashboardForceTab, setDashboardForceTab] = useState<DashboardTopTab | undefined>();
  const [categorySearchOpen, setCategorySearchOpen] = useState(false);
  const [allCategories, setAllCategories] = useState<CategorySearchItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();

  // Fetch all categories from all tab endpoints for search dropdown
  useEffect(() => {
    let ignore = false;
    const baseUrl = import.meta.env.VITE_API_URL;
    if (!baseUrl) { setCategoriesLoading(false); return; }
    const cleanBase = String(baseUrl).replace(/\/+$/, "");

    const fetchAll = async () => {
      setCategoriesLoading(true);
      const settled = await Promise.allSettled(
        CATEGORY_ENDPOINTS.map(async ({ tab, tabLabel, path }) => {
          const res = await fetch(`${cleanBase}${path}`);
          if (!res.ok) return [];
          const data = (await res.json()) as ApiCategoryPayload[];
          if (!Array.isArray(data)) return [];
          return data
            .filter((cat) => cat.category?.trim())
            .map((cat) => ({ category: cat.category.trim(), tab, tabLabel }));
        }),
      );
      if (ignore) return;
      const items: CategorySearchItem[] = [];
      for (const result of settled) {
        if (result.status === "fulfilled") items.push(...result.value);
      }
      setAllCategories(items);
      setCategoriesLoading(false);
    };
    void fetchAll();
    return () => { ignore = true; };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setCategorySearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCategories = useMemo(() => {
    const query = dashboardTopicQuery.trim().toLowerCase();
    if (!query) return allCategories;
    return allCategories.filter((item) =>
      item.category.toLowerCase().includes(query),
    );
  }, [dashboardTopicQuery, allCategories]);

  return (
    <div
      className="flex min-h-screen"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      <Sidebar
        activeMenu={activeMenu}
        onMenuChange={(menu) =>
          navigate(menu === "dashboard" ? "/" : "/dataset")
        }
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />

      {/* Main Content */}
      <main
        className="flex-1 app-main"
        style={
          {
            "--sidebar-width": sidebarCollapsed ? "72px" : "256px",
          } as CSSProperties
        }
      >
        {/* Header */}
        <header
          className="sticky top-0 z-20 px-3 sm:px-4 md:px-6 py-3 md:py-4 border-b backdrop-blur-md"
          style={{
            backgroundColor: isDark
              ? "rgba(0,0,0,0.8)"
              : "rgba(248,250,252,0.8)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="ml-12 lg:ml-0 flex-1 min-w-0">
              {activeMenu === "dashboard" && !isFormPage ? (
                <div ref={searchWrapperRef} className="relative w-full max-w-xl">
                  <FiSearch
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--color-text-secondary)", zIndex: 1 }}
                  />
                  <input
                    type="text"
                    value={dashboardTopicQuery}
                    onChange={(e) => {
                      setDashboardTopicQuery(e.target.value);
                      setDashboardForceTab(undefined);
                      setCategorySearchOpen(true);
                    }}
                    onFocus={() => setCategorySearchOpen(true)}
                    className="w-full rounded-xl border py-2.5 pl-9 pr-9 text-sm outline-none transition-all duration-200"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                    placeholder={t("Search category...")}
                    aria-label={t("Search dashboard category")}
                  />
                  {dashboardTopicQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setDashboardTopicQuery("");
                        setDashboardForceTab(undefined);
                        setCategorySearchOpen(false);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center"
                      style={{ color: "var(--color-text-secondary)", zIndex: 1 }}
                      aria-label={t("Clear search")}
                    >
                      <FiX size={16} />
                    </button>
                  )}
                  {categorySearchOpen && !categoriesLoading && filteredCategories.length > 0 && (
                    <div
                      className="absolute z-30 left-0 right-0 mt-1 max-h-72 overflow-y-auto rounded-xl border shadow-lg"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        borderColor: "var(--color-border)",
                      }}
                    >
                      {filteredCategories.map((item, idx) => (
                        <button
                          key={`${item.tab}-${item.category}-${idx}`}
                          type="button"
                          onClick={() => {
                            setDashboardTopicQuery(item.category);
                            setDashboardForceTab(item.tab);
                            setCategorySearchOpen(false);
                          }}
                          className="w-full text-left px-3 py-2.5 text-sm hover:opacity-80 flex items-center justify-between gap-2"
                          style={{
                            color: "var(--color-text)",
                            borderBottom: "1px solid var(--color-border)",
                          }}
                        >
                          <span>{item.category}</span>
                          <span
                            className="text-xs px-2 py-0.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: isDark ? "rgba(29,205,159,0.15)" : "rgba(71,110,174,0.1)",
                              color: "var(--color-primary)",
                            }}
                          >
                            {item.tabLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {categorySearchOpen && dashboardTopicQuery.trim() && filteredCategories.length === 0 && (
                    <div
                      className="absolute z-30 left-0 right-0 mt-1 rounded-xl border shadow-lg px-3 py-2.5 text-sm"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      {categoriesLoading ? t("Loading categories...") : t("No matching category found")}
                    </div>
                  )}
                </div>
              ) : (
                <div className="min-w-0">
                  <h1
                    className="text-base sm:text-lg md:text-xl font-bold truncate"
                    style={{ color: "var(--color-text)" }}
                  >
                    {isChartInfoCreatePage
                      ? t("Create Chart Info")
                      : isChartInfoUpdatePage
                        ? t("Update Chart Info")
                        : isDataEntryCreatePage
                          ? t("Create Data Entry")
                          : isDataEntryUpdatePage
                            ? t("Update Data Entry")
                            : t("Dataset Management")}
                  </h1>
                  <p
                    className="text-[11px] sm:text-xs mt-0.5 line-clamp-1"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {isDataEntryFormPage
                      ? t("Manage ministry data entry mapped to a chart box")
                      : isChartInfoFormPage
                        ? t("Create chart metadata for any ministry tab")
                        : t("Manage and input data for all ministry departments")}
                  </p>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                className="hidden md:flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-xs font-medium"
                style={{
                  background: isDark
                    ? "linear-gradient(135deg, rgba(29,205,159,0.15), rgba(22,153,118,0.15))"
                    : "linear-gradient(135deg, rgba(71,110,174,0.1), rgba(72,179,175,0.1))",
                  color: "var(--color-primary)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--color-primary)" }}
                />
                {t("Live Data")}
              </div>
              <LanguageSwitcher />
              <button
                onClick={toggleTheme}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-all duration-200"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text)",
                }}
                aria-label={
                  isDark ? t("Switch to light mode") : t("Switch to dark mode")
                }
                title={isDark ? t("Light Mode") : t("Dark Mode")}
              >
                {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-3 sm:p-4 md:p-6">
          {isChartInfoCreatePage ? (
            <ChartInfoCreatePage />
          ) : isChartInfoUpdatePage ? (
            <ChartInfoUpdatePage />
          ) : isDataEntryCreatePage ? (
            <DataEntryDynamicCreatePage />
          ) : isDataEntryUpdatePage ? (
            <DataEntryDynamicUpdatePage />
          ) : activeMenu === "dashboard" ? (
            <DashboardPage topicSearch={dashboardTopicQuery} forceTab={dashboardForceTab} />
          ) : (
            <DatasetPage />
          )}
        </div>
      </main>
      <AppToastHost />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<AppContent />} />
        <Route path="/dataset" element={<AppContent />} />
        <Route path="/dataset/chart-info/create" element={<AppContent />} />
        <Route path="/dataset/chart-info/update/:id" element={<AppContent />} />
        <Route path="/dataset/data-entry/create" element={<AppContent />} />
        <Route path="/dataset/data-entry/update/:id" element={<AppContent />} />
        <Route
          path="/chart-info/create"
          element={<Navigate to="/dataset/chart-info/create" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
