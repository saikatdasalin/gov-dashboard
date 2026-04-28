import { useState } from 'react';
import { FiFilter, FiCalendar, FiDatabase } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import type { DatasetFilter, TimestampFilter, FilterType } from '../types';

interface FilterBarProps {
  filterType: FilterType;
  datasetFilter: DatasetFilter;
  timestampFilter: TimestampFilter;
  onFilterTypeChange: (type: FilterType) => void;
  onDatasetFilterChange: (filter: DatasetFilter) => void;
  onTimestampFilterChange: (filter: TimestampFilter) => void;
}

const datasetOptions: DatasetFilter[] = [
  'Section', 'Overview KPIs', 'Media Regulation', 'Press & Notices',
  'Film & Culture', 'Citizen Services', 'Engagement', 'Analytics',
  'Geo Insights', 'Alerts',
];

const timestampOptions: TimestampFilter[] = ['yearly', 'monthly', 'half-yearly'];

export default function FilterBar({
  filterType,
  datasetFilter,
  timestampFilter,
  onFilterTypeChange,
  onDatasetFilterChange,
  onTimestampFilterChange,
}: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6 shadow-sm border"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2 mr-1 sm:mr-2" style={{ color: 'var(--color-primary)' }}>
          <FiFilter size={18} />
          <span className="font-semibold text-sm">{t('Filters')}</span>
        </div>

        {/* Filter Type Selector */}
        <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={() => { onFilterTypeChange('dataset'); setIsOpen(false); }}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-all"
            style={{
              backgroundColor: filterType === 'dataset' ? 'var(--color-primary)' : 'var(--color-surface)',
              color: filterType === 'dataset' ? '#ffffff' : 'var(--color-text)',
            }}
          >
            <FiDatabase size={14} />
            {t('Dataset')}
          </button>
          <button
            onClick={() => { onFilterTypeChange('timestamp'); setIsOpen(false); }}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-all"
            style={{
              backgroundColor: filterType === 'timestamp' ? 'var(--color-primary)' : 'var(--color-surface)',
              color: filterType === 'timestamp' ? '#ffffff' : 'var(--color-text)',
            }}
          >
            <FiCalendar size={14} />
            {t('Timestamp')}
          </button>
        </div>

        {/* Dataset Dropdown */}
        {filterType === 'dataset' && (
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all"
              style={{
                borderColor: 'var(--color-primary)',
                color: 'var(--color-primary)',
                backgroundColor: 'var(--color-surface)',
              }}
            >
              {t(datasetFilter)}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 8L1 3h10L6 8z" />
              </svg>
            </button>
            {isOpen && (
              <div className="absolute top-full left-0 mt-1 z-50 w-full min-w-[10rem] sm:min-w-48 max-h-72 overflow-y-auto rounded-xl shadow-xl border"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}>
                {datasetOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => { onDatasetFilterChange(opt); setIsOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm transition-all hover:opacity-80"
                    style={{
                      backgroundColor: datasetFilter === opt ? 'var(--color-card-gradient-from)' : 'transparent',
                      color: datasetFilter === opt ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {t(opt)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timestamp Dropdown */}
        {filterType === 'timestamp' && (
          <div className="flex flex-wrap gap-2">
            {timestampOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => onTimestampFilterChange(opt)}
                className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all capitalize"
                style={{
                  borderColor: timestampFilter === opt ? 'var(--color-primary)' : 'var(--color-border)',
                  backgroundColor: timestampFilter === opt ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: timestampFilter === opt ? '#ffffff' : 'var(--color-text)',
                }}
              >
                {t(opt)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
