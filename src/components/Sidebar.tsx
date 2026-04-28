import { useEffect, useState } from "react";
import {
  FiBarChart2,
  FiDatabase,
  FiChevronLeft,
  FiChevronRight,
  FiMenu,
  FiX,
} from "react-icons/fi";
import sidebarLogo from "../assets/logo.png";
import { useLanguage } from "../context/LanguageContext";

interface SidebarProps {
  activeMenu: "dashboard" | "dataset";
  onMenuChange: (menu: "dashboard" | "dataset") => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

export default function Sidebar({
  activeMenu,
  onMenuChange,
  collapsed,
  onCollapsedChange,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const menuItems = [
    { id: "dashboard" as const, label: t("Dashboard"), icon: FiBarChart2 },
    { id: "dataset" as const, label: t("Dataset"), icon: FiDatabase },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div
        className="flex items-center justify-between px-3 py-4 border-b gap-2"
        style={{ borderColor: "rgba(255,255,255,0.1)" }}
      >
        <div className={`flex items-center ${collapsed ? "" : "gap-2.5"}`}>
          <img
            src={sidebarLogo}
            alt={t("Ministry logo")}
            className="w-8 h-8 rounded-md object-cover"
          />
          {!collapsed && (
            <p
              className="text-[11px] leading-tight font-bold flex-1 break-words"
              style={{ color: "var(--color-sidebar-text)" }}
            >
              {t("Ministry of Information and Broadcasting")}
            </p>
          )}
        </div>
        <button
          onClick={() => {
            onCollapsedChange(!collapsed);
            setMobileOpen(false);
          }}
          className="p-1.5 rounded-lg transition-colors hover:opacity-80 hidden lg:block"
          style={{ color: "var(--color-sidebar-text)" }}
        >
          {collapsed ? (
            <FiChevronRight size={18} />
          ) : (
            <FiChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeMenu === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onMenuChange(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                collapsed ? "justify-center" : ""
              }`}
              style={{
                backgroundColor: isActive
                  ? "var(--color-sidebar-active)"
                  : "transparent",
                color: "var(--color-sidebar-text)",
              }}
              onMouseEnter={(e) => {
                if (!isActive)
                  e.currentTarget.style.backgroundColor =
                    "var(--color-sidebar-hover)";
              }}
              onMouseLeave={(e) => {
                if (!isActive)
                  e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <Icon size={20} />
              {!collapsed && (
                <span className="font-medium text-sm">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg shadow-lg"
        style={{
          backgroundColor: "var(--color-sidebar-bg)",
          color: "var(--color-sidebar-text)",
        }}
      >
        {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 transition-all duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{
          width: collapsed ? "72px" : "256px",
          backgroundColor: "var(--color-sidebar-bg)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)", // for Safari
          borderRight: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
