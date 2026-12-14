/**
 * Reusable UI building blocks derived from the Figma screens and the
 * design-system package. Presentational only: no service calls here.
 */
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Cable,
  CardSim,
  Gauge,
  Globe,
  Lightbulb,
  Moon,
  MessageSquare,
  MonitorSmartphone,
  Phone,
  Radio,
  Router,
  ScanSearch,
  Signal,
  Sun,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { IconName } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION, prefersReducedMotion, withViewTransition } from './motion';

const ICONS: Record<IconName, LucideIcon> = {
  gsm: Radio,
  fiber: Router,
  mobile: Signal,
  phone: Phone,
  globe: Globe,
  roaming: Radio,
  wifi: Wifi,
  signal: Signal,
  sim: CardSim,
  message: MessageSquare,
  router: Router,
  cable: Cable,
  devices: MonitorSmartphone,
  speed: Gauge,
  drop: Activity,
  lights: Lightbulb,
  'no-internet': WifiOff,
};

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const Component = ICONS[name] ?? Globe;
  return <Component size={size} strokeWidth={1.8} aria-hidden="true" />;
}

/** Forward arrow that flips in RTL. */
export function ForwardArrow({ size = 18 }: { size?: number }) {
  return <ArrowRight size={size} className="mirror arrow-forward" aria-hidden="true" />;
}

export function BackArrow({ size = 16 }: { size?: number }) {
  return <ArrowLeft size={size} className="mirror arrow-back" aria-hidden="true" />;
}

type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'outline';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  busy = false,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  /** Shows a spinner in the button while an action is in progress. */
  busy?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} btn-${size} ${busy ? 'is-busy' : ''} ${className}`.replace(/\s+/g, ' ').trim()}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <span className="spinner btn-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function AppHeader({
  progress,
  onBack,
}: {
  /** 1–6 filled segments; omit to hide the bar. */
  progress?: number;
  /** Shows a Back pill in place of the brand (billing screens). */
  onBack?: () => void;
}) {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <header className="app-header">
      <div className="app-header-row">
        {onBack ? (
          <button type="button" className="pill-button header-back" onClick={onBack}>
            <BackArrow />
            {t.back}
          </button>
        ) : (
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <ScanSearch size={18} strokeWidth={2} />
            </span>
            <strong>{t.appName}</strong>
          </div>
        )}
        <div className="header-tools">
          <button
            type="button"
            className="pill-button icon-pill theme-toggle"
            aria-label={isDark ? t.lightModeLabel : t.darkModeLabel}
            title={isDark ? t.lightModeLabel : t.darkModeLabel}
            onClick={() => withViewTransition(toggleTheme)}
          >
            <span key={theme} className="theme-icon">
              {isDark ? <Sun size={18} strokeWidth={2} aria-hidden="true" /> : <Moon size={18} strokeWidth={2} aria-hidden="true" />}
            </span>
          </button>
          <button
            type="button"
            className="pill-button lang-toggle"
            lang={locale === 'en' ? 'ar' : 'en'}
            aria-label={t.switchLanguageLabel}
            onClick={() => withViewTransition(() => setLocale(locale === 'en' ? 'ar' : 'en'))}
          >
            {t.switchLanguage}
          </button>
        </div>
      </div>
      {progress !== undefined && (
        <div className="segments" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={progress}>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={i < progress ? (i === progress - 1 ? 'on current' : 'on') : ''} />
          ))}
        </div>
      )}
    </header>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  const { t } = useI18n();
  if (items.length === 0) return null;
  return (
    <nav className="breadcrumb" aria-label={t.breadcrumb}>
      <ol>
        {items.map((item, i) => (
          <li key={`${i}-${item}`} aria-current={i === items.length - 1 ? 'page' : undefined}>
            {i > 0 && <span className="crumb-sep" aria-hidden="true">›</span>}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeading({
  kicker,
  title,
  intro,
  center = false,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`page-heading ${center ? 'center' : ''}`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h1>{title}</h1>
      {intro && <p className="intro">{intro}</p>}
    </div>
  );
}

export function ChoiceCard({
  title,
  detail,
  icon,
  selected = false,
  busy = false,
  onClick,
  trailing,
}: {
  title: string;
  detail?: string;
  icon: ReactNode;
  selected?: boolean;
  /** Shows a loading state while the next screen is on its way. */
  busy?: boolean;
  onClick?: () => void;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`choice ${selected ? 'is-selected' : ''} ${busy ? 'is-busy' : ''}`}
      aria-pressed={selected}
      aria-busy={busy || undefined}
      onClick={onClick}
    >
      <span className="choice-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="choice-copy">
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
      <span className="choice-end" aria-hidden="true">
        {busy ? <span className="spinner choice-spinner" /> : (trailing ?? <ForwardArrow size={16} />)}
      </span>
    </button>
  );
}

export function InfoNote({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="info-note">
      {icon && <span className="info-note-icon" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </p>
  );
}

export function Dialog({
  open,
  title,
  onClose,
  children,
  center = false,
  mark,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  center?: boolean;
  mark?: ReactNode;
}) {
  const { t } = useI18n();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  // Stays mounted briefly after closing so it can animate out.
  const [rendered, setRendered] = useState(open);
  const closing = rendered && !open;

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    if (prefersReducedMotion()) {
      setRendered(false);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), MOTION.fast);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open && !rendered) return null;
  return (
    <div
      className={`overlay ${closing ? 'is-closing' : ''}`}
      onMouseDown={(e) => !closing && e.target === e.currentTarget && onClose()}
    >
      <section className={`dialog ${center ? 'center' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button ref={closeRef} type="button" className="dialog-close" onClick={onClose} aria-label={t.close}>
          <X size={18} />
        </button>
        {mark && <span className="dialog-mark" aria-hidden="true">{mark}</span>}
        <h2 id={titleId}>{title}</h2>
        {children}
      </section>
    </div>
  );
}

export function ProgressBar({ value, label, active = false }: { value: number; label: string; active?: boolean }) {
  return (
    <div
      className={`bar ${active ? 'is-active' : ''} ${value >= 100 ? 'is-full' : ''}`}
      role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <span style={{ inlineSize: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

/** Keeps codes, amounts and numbers left-to-right inside Arabic text. */
export function Ltr({ children }: { children: ReactNode }) {
  return <bdi dir="ltr">{children}</bdi>;
}

export function Page({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <>
      <main className="page" id="main">
        {children}
      </main>
      {actions && <div className="action-bar">{actions}</div>}
    </>
  );
}

/**
 * Loading state. With `rows`, shows shimmering placeholder cards shaped like
 * the list that is on its way; the spoken status stays the same.
 */
export function Loading({ rows = 0 }: { rows?: number }) {
  const { t } = useI18n();
  if (rows > 0) {
    return (
      <div className="skeleton-list" role="status">
        <span className="visually-hidden">{t.loading}</span>
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className="skeleton-card" aria-hidden="true">
            <span className="skeleton-icon" />
            <span className="skeleton-lines">
              <span />
              <span />
            </span>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {t.loading}
    </div>
  );
}

export function ErrorNote({ onRetry }: { onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="error-note" role="alert">
      <p>{t.loadError}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t.tryAgain}
        </Button>
      )}
    </div>
  );
}
