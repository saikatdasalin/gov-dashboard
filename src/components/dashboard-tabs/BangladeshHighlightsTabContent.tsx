import { FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "../../context/ThemeContext";

type HighlightsContext = "dashboard" | "dataset";

interface BangladeshHighlightsTabContentProps {
  context: HighlightsContext;
}

export default function BangladeshHighlightsTabContent({
  context,
}: BangladeshHighlightsTabContentProps) {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const textColor = isDark ? "#E2E8F0" : "#1E293B";
  const gridColor = isDark ? "#334155" : "#E2E8F0";
  const palette = isDark
    ? ["#1DCD9F", "#34D9AE", "#169976", "#7AF2D0", "#0F7F61"]
    : ["#476EAE", "#5F80BA", "#355D99", "#7B97C5", "#A7B9D9"];
  const tooltipStyle = {
    backgroundColor: isDark ? "#111827" : "#FFFFFF",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: textColor,
  };

  const familyCardStatus = [
    { name: "Received Family Card", value: 10450000 },
    { name: "Pending Verification", value: 1320000 },
    { name: "Left to Cover", value: 480000 },
  ];

  const canalDiggingByDivision = [
    { division: "Dhaka", completedKm: 145, leftKm: 40 },
    { division: "Chattogram", completedKm: 170, leftKm: 55 },
    { division: "Rajshahi", completedKm: 115, leftKm: 38 },
    { division: "Khulna", completedKm: 130, leftKm: 35 },
    { division: "Sylhet", completedKm: 92, leftKm: 28 },
    { division: "Barishal", completedKm: 118, leftKm: 31 },
    { division: "Rangpur", completedKm: 108, leftKm: 29 },
    { division: "Mymensingh", completedKm: 96, leftKm: 26 },
  ];

  const scholarsAllowanceStatus = [
    { name: "Allowance Received", value: 182400 },
    { name: "Pending", value: 27300 },
    { name: "Left to Enroll", value: 12100 },
  ];

  const scholarsAllowanceYearly = [
    { year: "2022", received: 142000, pending: 31000 },
    { year: "2023", received: 158000, pending: 29800 },
    { year: "2024", received: 171500, pending: 28400 },
    { year: "2025", received: 182400, pending: 27300 },
  ];

  const treePlantationByCity = [
    { city: "Dhaka", planted: 620000, targetLeft: 95000 },
    { city: "Chattogram", planted: 540000, targetLeft: 82000 },
    { city: "Rajshahi", planted: 410000, targetLeft: 73000 },
    { city: "Khulna", planted: 385000, targetLeft: 68000 },
    { city: "Sylhet", planted: 332000, targetLeft: 62000 },
    { city: "Barishal", planted: 296000, targetLeft: 51000 },
    { city: "Rangpur", planted: 308000, targetLeft: 56000 },
    { city: "Mymensingh", planted: 287000, targetLeft: 47000 },
  ];

  const treeTypeMix = [
    { name: "Fruit Trees", value: 980000 },
    { name: "Forest Trees", value: 1260000 },
    { name: "Medicinal Trees", value: 540000 },
    { name: "Roadside Trees", value: 720000 },
  ];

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

      <div className="grid grid-cols-1 gap-4">
        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            1. Family Card Distribution
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Received, pending, and left-to-cover households.
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie
                data={familyCardStatus}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {familyCardStatus.map((item, index) => (
                  <Cell key={item.name} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            2. Canal Digging Progress by Division
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Where canal digging has happened and what is left.
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={canalDiggingByDivision}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="division" tick={{ fill: textColor, fontSize: 10 }} />
              <YAxis tick={{ fill: textColor, fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${v.toLocaleString()} km`} />
              <Legend />
              <Bar dataKey="completedKm" stackId="a" fill={palette[0]} name="Completed (km)" />
              <Bar dataKey="leftKm" stackId="a" fill={palette[2]} name="Left (km)" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            3. Islamic Scholars Allowance
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Total received allowance versus pending and left-to-enroll scholars.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={scholarsAllowanceStatus}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label
                >
                  {scholarsAllowanceStatus.map((item, index) => (
                    <Cell key={item.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={scholarsAllowanceYearly}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="year" tick={{ fill: textColor, fontSize: 10 }} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
                <Line type="monotone" dataKey="received" stroke={palette[0]} strokeWidth={2.5} name="Received" />
                <Line type="monotone" dataKey="pending" stroke={palette[2]} strokeWidth={2.5} name="Pending" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h3 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
            4. Tree Plantation by City
          </h3>
          <p className="text-sm mb-3" style={{ color: "var(--color-text-secondary)" }}>
            Number of planted trees in each city and target left.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={treePlantationByCity}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="city" tick={{ fill: textColor, fontSize: 10 }} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
                <Bar dataKey="planted" fill={palette[1]} name="Planted" />
                <Bar dataKey="targetLeft" fill={palette[3]} name="Left" />
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={treeTypeMix}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={78}
                  label
                >
                  {treeTypeMix.map((item, index) => (
                    <Cell key={item.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  );
}
