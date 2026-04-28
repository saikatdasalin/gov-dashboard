import { IconType } from 'react-icons';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: IconType;
}

export default function KPICard({ title, value, change, isPositive = true, icon: Icon }: KPICardProps) {
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const borderGradient = isDark
    ? 'linear-gradient(135deg, #1DCD9F, #169976)'
    : 'linear-gradient(135deg, #476EAE, #48B3AF)';

  return (
    <div className="relative pl-5 sm:pl-6 w-full">
      <span
        aria-hidden
        className="absolute left-2 top-0 bottom-0 w-px"
        style={{ backgroundColor: 'var(--color-border)' }}
      />
      <span
        aria-hidden
        className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2"
        style={{
          borderColor: 'var(--color-primary)',
          backgroundColor: 'var(--color-surface)',
        }}
      />
      <div
        className="rounded-xl p-px shadow-sm transition-all duration-200 hover:shadow-md"
        style={{ background: borderGradient }}
      >
        <div
          className="rounded-[11px] px-3 py-2"
          style={{ backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.06em] truncate"
              style={{ color: 'var(--color-text-secondary)' }}
              title={t(title)}
            >
              {t(title)}
            </p>
            {change && (
              <p
                className="text-[11px] font-medium truncate mt-1"
                style={{ color: isPositive ? (isDark ? '#34D9AE' : '#355D99') : '#DC2626' }}
                title={change}
              >
                {isPositive ? '+' : '-'} {change}
              </p>
            )}
          </div>
            <div className="flex items-center gap-2 shrink-0">
              <p className="text-base font-bold whitespace-nowrap" style={{ color: 'var(--color-text)' }}>
                {typeof value === 'number' ? value.toLocaleString() : value}
              </p>
              <span
                className="w-7 h-7 rounded-md flex items-center justify-center"
                style={{
                  backgroundColor: isDark ? 'rgba(29,205,159,0.15)' : 'rgba(71,110,174,0.15)',
                  color: 'var(--color-primary)',
                }}
              >
                <Icon size={14} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
