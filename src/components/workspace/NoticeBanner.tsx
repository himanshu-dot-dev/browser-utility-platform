import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type NoticeTone = 'info' | 'success' | 'warning' | 'error';

interface NoticeBannerProps {
  tone?: NoticeTone;
  title: string;
  children?: ReactNode;
}

const TONE_CLASSES: Record<NoticeTone, string> = {
  info: 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  success: 'border-[var(--success)] bg-[var(--accent-tint)] text-[var(--text-primary)]',
  warning: 'border-[var(--warning)] bg-[var(--bg-surface)] text-[var(--text-primary)]',
  error: 'border-[var(--danger)] bg-[var(--bg-surface)] text-[var(--text-primary)]',
};

const ICON_COLOR: Record<NoticeTone, string> = {
  info: 'text-[var(--accent-text)]',
  success: 'text-[var(--success)]',
  warning: 'text-[var(--warning)]',
  error: 'text-[var(--danger)]',
};

function NoticeIcon({ tone }: { tone: NoticeTone }) {
  const cls = `h-4 w-4 shrink-0 mt-0.5 ${ICON_COLOR[tone]}`;
  switch (tone) {
    case 'success':
      return <CheckCircle2 className={cls} aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'error':
      return <AlertCircle className={cls} aria-hidden="true" />;
    default:
      return <Info className={cls} aria-hidden="true" />;
  }
}

export function NoticeBanner({ tone = 'info', title, children }: NoticeBannerProps) {
  const role = tone === 'error' ? 'alert' : 'status';
  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm ${TONE_CLASSES[tone]}`}
    >
      <NoticeIcon tone={tone} />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-[var(--text-primary)]">{title}</p>
        {children && <div className="mt-1 text-[var(--text-secondary)]">{children}</div>}
      </div>
    </div>
  );
}
