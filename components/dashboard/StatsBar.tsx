type Props = {
  totalJobs: number;
  avgMatchRate: number;
  companiesResearched: number;
  jobsThisWeek: number;
};

function BriefcaseIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
    </svg>
  );
}

function TrendingUpIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2M5 21H3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

export function StatsBar({ totalJobs, avgMatchRate, companiesResearched, jobsThisWeek }: Props) {
  const stats = [
    {
      label: "Total Jobs Found",
      value: String(totalJobs),
      trend: `+${jobsThisWeek} this week`,
      icon: <BriefcaseIcon />,
    },
    {
      label: "Avg. Match Rate",
      value: totalJobs > 0 ? `${avgMatchRate}%` : "—",
      trend: "all time avg",
      icon: <TrendingUpIcon />,
    },
    {
      label: "Companies Researched",
      value: String(companiesResearched),
      trend: `of ${totalJobs} jobs`,
      icon: <BuildingIcon />,
    },
    {
      label: "Jobs This Week",
      value: String(jobsThisWeek),
      trend: "last 7 days",
      icon: <CalendarIcon />,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-surface border border-border rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-light flex items-center justify-center text-accent">
              {stat.icon}
            </div>
            <span className="bg-success-lightest text-success-darker rounded-sm px-2 py-0.5 text-xs font-medium">
              {stat.trend}
            </span>
          </div>
          <p className="text-[30px] font-semibold text-text-primary leading-9">
            {stat.value}
          </p>
          <p className="text-sm text-text-secondary mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
