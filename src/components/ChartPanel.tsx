import { useState, useRef } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { FiDownload, FiGrid, FiBarChart2 } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import type { ChartDataPoint, ViewMode } from '../types';
import { downloadChartAsImage, downloadChartAsPDF, downloadTableAsExcel, downloadTableAsPDF } from '../utils/download';

interface ChartPanelProps {
  title: string;
  data: ChartDataPoint[];
  chartType: 'line' | 'bar' | 'pie' | 'heatmap';
  chartId: string;
}

const LIGHT_COLORS = ['#2563EB', '#EA580C', '#16A34A', '#9333EA', '#DC2626', '#0891B2', '#CA8A04', '#DB2777'];
const DARK_COLORS = ['#60A5FA', '#FB923C', '#34D399', '#C084FC', '#F87171', '#22D3EE', '#FBBF24', '#F472B6'];

export default function ChartPanel({ title, data, chartType, chartId }: ChartPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('chart');
  const [showDownload, setShowDownload] = useState(false);
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const textColor = isDark ? '#E2E8F0' : '#1E293B';
  const gridColor = isDark ? '#333333' : '#E2E8F0';

  const handleDownload = async (format: string) => {
    if (viewMode === 'chart') {
      if (format === 'pdf') await downloadChartAsPDF(chartId, title);
      else await downloadChartAsImage(chartId, title);
    } else {
      if (format === 'pdf') downloadTableAsPDF(data, title);
      else downloadTableAsExcel(data, title);
    }
    setShowDownload(false);
  };

  const renderChart = () => {
    if (chartType === 'line') {
      return (
        <ResponsiveContainer width="100%" height={280} minHeight={240}>
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
            <YAxis tick={{ fill: textColor, fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#222222' : '#FFFFFF',
                border: `1px solid ${isDark ? '#333' : '#E2E8F0'}`,
                borderRadius: '12px',
                color: textColor,
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="value" stroke={colors[0]} strokeWidth={2.5} dot={{ r: 4, fill: colors[0] }} name={t('Primary')} />
            {data[0]?.value2 !== undefined && (
              <Line type="monotone" dataKey="value2" stroke={colors[1]} strokeWidth={2} dot={{ r: 3, fill: colors[1] }} name={t('Secondary')} />
            )}
            {data[0]?.value3 !== undefined && (
              <Line type="monotone" dataKey="value3" stroke={colors[2]} strokeWidth={2} dot={{ r: 3, fill: colors[2] }} name={t('Tertiary')} />
            )}
          </LineChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === 'bar') {
      return (
        <ResponsiveContainer width="100%" height={280} minHeight={240}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
            <YAxis tick={{ fill: textColor, fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#222222' : '#FFFFFF',
                border: `1px solid ${isDark ? '#333' : '#E2E8F0'}`,
                borderRadius: '12px',
                color: textColor,
              }}
            />
            <Legend />
            <Bar dataKey="value" fill={colors[0]} radius={[6, 6, 0, 0]} name={t('Primary')} />
            {data[0]?.value2 !== undefined && (
              <Bar dataKey="value2" fill={colors[1]} radius={[6, 6, 0, 0]} name={t('Secondary')} />
            )}
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === 'pie') {
      return (
        <ResponsiveContainer width="100%" height={280} minHeight={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius="80%"
              innerRadius="40%"
              fill={colors[0]}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#222222' : '#FFFFFF',
                border: `1px solid ${isDark ? '#333' : '#E2E8F0'}`,
                borderRadius: '12px',
                color: textColor,
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    // Heatmap - render as a grid
    if (chartType === 'heatmap') {
      const maxVal = Math.max(...data.map((d) => d.value), 1);
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-3 sm:p-4">
          {data.map((item, idx) => {
            const intensity = item.value / maxVal;
            const bgColor = isDark
              ? `rgba(29, 205, 159, ${0.1 + intensity * 0.8})`
              : `rgba(71, 110, 174, ${0.1 + intensity * 0.8})`;
            return (
              <div
                key={idx}
                className="rounded-xl p-3 text-center transition-all hover:scale-105"
                style={{ backgroundColor: bgColor }}
              >
                <div className="text-xs font-medium truncate" style={{ color: intensity > 0.5 ? '#FFFFFF' : textColor }}>
                  {item.name}
                </div>
                <div className="text-lg font-bold mt-1" style={{ color: intensity > 0.5 ? '#FFFFFF' : textColor }}>
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return null;
  };

  const renderTable = () => (
    <div className="overflow-x-auto -mx-2 sm:mx-0">
      <table className="w-full text-xs sm:text-sm min-w-[480px]">
        <thead>
          <tr style={{ borderBottom: `2px solid var(--color-primary)` }}>
            <th className="text-left py-2.5 px-3 sm:py-3 sm:px-4 font-semibold" style={{ color: 'var(--color-primary)' }}>{t('Name')}</th>
            <th className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-semibold" style={{ color: 'var(--color-primary)' }}>{t('Value')}</th>
            {data[0]?.value2 !== undefined && (
              <th className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-semibold" style={{ color: 'var(--color-primary)' }}>{t('Value 2')}</th>
            )}
            {data[0]?.value3 !== undefined && (
              <th className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-semibold" style={{ color: 'var(--color-primary)' }}>{t('Value 3')}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              className="transition-colors"
              style={{
                backgroundColor: idx % 2 === 0 ? 'var(--color-surface-alt)' : 'transparent',
                borderBottom: `1px solid var(--color-border)`,
              }}
            >
              <td className="py-2 px-3 sm:py-2.5 sm:px-4" style={{ color: 'var(--color-text)' }}>{row.name}</td>
              <td className="py-2 px-3 sm:py-2.5 sm:px-4 text-right font-medium" style={{ color: 'var(--color-text)' }}>{row.value.toLocaleString()}</td>
              {row.value2 !== undefined && (
                <td className="py-2 px-3 sm:py-2.5 sm:px-4 text-right font-medium" style={{ color: 'var(--color-text)' }}>{row.value2.toLocaleString()}</td>
              )}
              {row.value3 !== undefined && (
                <td className="py-2 px-3 sm:py-2.5 sm:px-4 text-right font-medium" style={{ color: 'var(--color-text)' }}>{row.value3.toLocaleString()}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div
      ref={panelRef}
      className="rounded-2xl border shadow-sm overflow-hidden"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3 sm:py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <h3 className="font-semibold text-sm sm:text-base min-w-0 flex-1 truncate" style={{ color: 'var(--color-text)' }} title={t(title)}>{t(title)}</h3>
        <div className="flex items-center gap-2 shrink-0">
          {/* View Mode Toggle */}
          <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: 'var(--color-border)' }}>
            <button
              onClick={() => setViewMode('chart')}
              className="p-2 transition-all"
              style={{
                backgroundColor: viewMode === 'chart' ? 'var(--color-primary)' : 'transparent',
                color: viewMode === 'chart' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
              title={t("Chart View")}
            >
              <FiBarChart2 size={16} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className="p-2 transition-all"
              style={{
                backgroundColor: viewMode === 'table' ? 'var(--color-primary)' : 'transparent',
                color: viewMode === 'table' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
              title={t("Table View")}
            >
              <FiGrid size={16} />
            </button>
          </div>

          {/* Download */}
          <div className="relative">
            <button
              onClick={() => setShowDownload(!showDownload)}
              className="p-2 rounded-lg transition-all border"
              style={{
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
              title={t("Download")}
            >
              <FiDownload size={16} />
            </button>
            {showDownload && (
              <div
                className="absolute right-0 top-full mt-1 z-50 rounded-xl shadow-xl border overflow-hidden min-w-36"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {viewMode === 'chart' ? (
                  <>
                    <button onClick={() => handleDownload('pdf')} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-all" style={{ color: 'var(--color-text)' }}>
                      {t("Download as PDF")}
                    </button>
                    <button onClick={() => handleDownload('image')} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-all" style={{ color: 'var(--color-text)' }}>
                      {t("Download as Image")}
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleDownload('pdf')} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-all" style={{ color: 'var(--color-text)' }}>
                      {t("Download as PDF")}
                    </button>
                    <button onClick={() => handleDownload('xlsx')} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-all" style={{ color: 'var(--color-text)' }}>
                      {t("Download as Excel")}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div id={chartId} className="p-2 sm:p-4">
        {viewMode === 'chart' ? renderChart() : renderTable()}
      </div>
    </div>
  );
}
