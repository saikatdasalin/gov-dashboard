import { useEffect, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { getAllDatasets } from "../utils/storage";

type HighlightsContext = "dashboard" | "dataset";

interface BangladeshHighlightsTabContentProps {
  context: HighlightsContext;
}

interface HighlightCard {
  key: string;
  label: string;
  value: number;
}

export default function BangladeshHighlightsTabContent({
  context,
}: BangladeshHighlightsTabContentProps) {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [cards, setCards] = useState<HighlightCard[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);

  useEffect(() => {
    const loadHighlights = () => {
      const datasets = getAllDatasets();
      const nextCards: HighlightCard[] = [
        {
          key: "information",
          label: "Information & Broadcasting",
          value: datasets.information.entries.length,
        },
        {
          key: "health",
          label: "Health Information",
          value: datasets.health.entries.length,
        },
        {
          key: "business",
          label: "Business Information",
          value: datasets.business.entries.length,
        },
        {
          key: "medicine",
          label: "Medicine Information",
          value: datasets.medicine.entries.length,
        },
      ];

      setCards(nextCards);
      setTotalEntries(nextCards.reduce((sum, item) => sum + item.value, 0));
    };

    loadHighlights();
    window.addEventListener("storage-updated", loadHighlights);
    return () => window.removeEventListener("storage-updated", loadHighlights);
  }, []);

  return (
    <section>
      {context === "dataset" && (
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => navigate("/dataset/data-entry/create?tab=highlights&view=data")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            <FiPlus size={14} />
            Add Entry
          </button>
        </div>
      )}

      <div
        className="rounded-2xl border p-5 mb-6"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(29,205,159,0.12), rgba(22,153,118,0.08))"
            : "linear-gradient(135deg, rgba(71,110,174,0.1), rgba(72,179,175,0.08))",
          borderColor: "var(--color-border)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: "var(--color-primary)" }}
        >
          Bangladesh Highlights
        </p>
        <h2 className="text-lg font-bold mb-1" style={{ color: "var(--color-text)" }}>
          Unified Ministry Snapshot
        </h2>
        <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
          {context === "dashboard"
            ? "A quick national view across information, health, business, and medicine."
            : "A quick dataset coverage view across all ministry data collections."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card) => (
          <article
            key={card.key}
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <p className="text-xs mb-2" style={{ color: "var(--color-text-secondary)" }}>
              {card.label}
            </p>
            <p className="text-2xl font-bold" style={{ color: "var(--color-text)" }}>
              {card.value.toLocaleString()}
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--color-text-secondary)" }}>
              Data entries
            </p>
          </article>
        ))}
      </div>

      <div
        className="rounded-xl border p-4"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <p className="text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
          Total Entries Across Ministries
        </p>
        <p className="text-3xl font-bold mt-1" style={{ color: "var(--color-primary)" }}>
          {totalEntries.toLocaleString()}
        </p>
      </div>
    </section>
  );
}
