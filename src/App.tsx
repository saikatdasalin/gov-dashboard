import { useState, type CSSProperties } from "react";
import "./App.css";
import { ThemeProvider } from "./context/ThemeContext";
import Sidebar from "./components/Sidebar";
import AppToastHost from "./components/AppToastHost";
import DashboardPage from "./pages/DashboardPage";
import DatasetPage from "./pages/DatasetPage";
import ChartInfoCreatePage from "./pages/ChartInfoCreatePage";
import ChartInfoUpdatePage from "./pages/ChartInfoUpdatePage";
import DataEntryCreatePage from "./pages/DataEntryCreatePage";
import DataEntryUpdatePage from "./pages/DataEntryUpdatePage";
import { useTheme } from "./context/ThemeContext";
import { useLanguage } from "./context/LanguageContext";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { FiMoon, FiSearch, FiSun } from "react-icons/fi";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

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
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();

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
          className="sticky top-0 z-20 px-6 py-4 border-b backdrop-blur-md"
          style={{
            backgroundColor: isDark
              ? "rgba(0,0,0,0.8)"
              : "rgba(248,250,252,0.8)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="ml-12 lg:ml-0 flex-1">
              {activeMenu === "dashboard" && !isFormPage ? (
                <div className="relative w-full max-w-xl">
                  <FiSearch
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--color-text-secondary)" }}
                  />
                  <input
                    type="text"
                    value={dashboardTopicQuery}
                    onChange={(e) => setDashboardTopicQuery(e.target.value)}
                    className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none transition-all duration-200"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                    placeholder={t("Search topic: information, health, business, medicine")}
                    aria-label={t("Search dashboard topic")}
                  />
                </div>
              ) : (
                <div>
                  <h1
                    className="text-xl font-bold"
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
                    className="text-xs mt-0.5"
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
            <div className="flex items-center gap-2">
              <div
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium"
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
                className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-200"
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
        <div className="p-6">
          {isChartInfoCreatePage ? (
            <ChartInfoCreatePage />
          ) : isChartInfoUpdatePage ? (
            <ChartInfoUpdatePage />
          ) : isDataEntryCreatePage ? (
            <DataEntryCreatePage />
          ) : isDataEntryUpdatePage ? (
            <DataEntryUpdatePage />
          ) : activeMenu === "dashboard" ? (
            <DashboardPage topicSearch={dashboardTopicQuery} />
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
