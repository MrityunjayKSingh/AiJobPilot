type Props = {
  completionPercent: number;
  missingFields: string[];
};

const RADIUS = 38;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CompletionIndicator({ completionPercent, missingFields }: Props) {
  const offset = CIRCUMFERENCE * (1 - completionPercent / 100);

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex items-center gap-6">
      <div className="relative shrink-0 w-[88px] h-[88px]">
        <svg width="88" height="88" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-text-primary font-semibold text-sm">
          {completionPercent}%
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-text-primary font-semibold text-base mb-1">Complete your profile</p>
        <p className="text-text-secondary text-sm mb-3">
          A complete profile helps us find better job matches for you.
        </p>
        <div className="flex flex-wrap gap-2">
          {missingFields.map((field) => (
            <span
              key={field}
              className="bg-accent-light text-accent font-medium text-xs px-2 py-0.5 rounded-full uppercase tracking-wide"
            >
              {field}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
