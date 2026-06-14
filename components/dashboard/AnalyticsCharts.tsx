"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Hex mirrors CSS tokens — SVG attrs don't support var()
const ACCENT = "#7c5cfc";
const SUCCESS = "#10b981";
const INFO = "#61a8ff";
const GRID = "#e7eaf3";
const AXIS_LABEL = "#9ca3af";

type Props = {
  jobsOverTime: Array<{ label: string; jobs: number }>;
  matchDistribution: Array<{ range: string; count: number }>;
  researchActivity: Array<{ label: string; count: number }>;
};

const axisTick = { fill: AXIS_LABEL, fontSize: 12 };
const tooltipStyle = { border: `1px solid ${GRID}`, borderRadius: 8, fontSize: 12 };

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-sm text-text-muted">{message}</p>
    </div>
  );
}

export function AnalyticsCharts({ jobsOverTime, matchDistribution, researchActivity }: Props) {
  const hasJobsData = jobsOverTime.some((d) => d.jobs > 0);
  const hasMatchData = matchDistribution.some((d) => d.count > 0);
  const hasResearchData = researchActivity.some((d) => d.count > 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Jobs Found Over Time */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary mb-5">
          Jobs Found Over Time
        </h2>
        <div style={{ height: 180 }}>
          {hasJobsData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={jobsOverTime} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="accentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={ACCENT} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} interval={4} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="jobs"
                  stroke={ACCENT}
                  strokeWidth={3}
                  fill="url(#accentGradient)"
                  dot={false}
                  activeDot={{ r: 4, fill: ACCENT }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart message="No jobs found yet. Run a search to see activity." />
          )}
        </div>
      </div>

      {/* Match Score Distribution + Company Research Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-text-primary mb-5">
            Match Score Distribution
          </h2>
          <div style={{ height: 160 }}>
            {hasMatchData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matchDistribution} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={GRID} vertical={false} />
                  <XAxis dataKey="range" tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill={SUCCESS} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No scored jobs yet." />
            )}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-text-primary mb-5">
            Company Research Activity
          </h2>
          <div style={{ height: 160 }}>
            {hasResearchData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={researchActivity} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={GRID} vertical={false} />
                  <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill={INFO} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No company research this week." />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
