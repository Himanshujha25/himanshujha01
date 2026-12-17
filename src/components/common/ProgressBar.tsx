import { cn } from '../../utils/cn';

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  tone?: 'indigo' | 'emerald';
  className?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  tone = 'indigo',
  className,
}: ProgressBarProps) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const percentage = Math.round(ratio * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800',
        className,
      )}
    >
      <div
        className={cn(
          'h-full w-full origin-left rounded-full transition-transform duration-200 ease-out',
          tone === 'emerald'
            ? 'bg-emerald-600 dark:bg-emerald-500'
            : 'bg-indigo-600 dark:bg-indigo-500',
        )}
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}
