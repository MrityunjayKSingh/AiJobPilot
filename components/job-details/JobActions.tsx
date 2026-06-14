type Props = {
  applyUrl: string | null;
};

export function JobActions({ applyUrl }: Props) {
  if (!applyUrl) return null;

  return (
    <div className="flex justify-end pb-2">
      <a
        href={applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 bg-accent text-accent-foreground font-medium text-sm px-6 py-3 rounded-md hover:opacity-90 transition-opacity"
      >
        Apply Now
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
          />
        </svg>
      </a>
    </div>
  );
}
