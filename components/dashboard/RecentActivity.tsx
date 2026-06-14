export type ActivityItem = {
  id: string;
  message: string;
  timestamp: string;
  type: "job_found" | "company_researched";
};

type Props = {
  activities: ActivityItem[];
};

function ActivityDot({ type }: { type: ActivityItem["type"] }) {
  if (type === "job_found") {
    return (
      <div className="relative flex-shrink-0 w-4 h-4 mt-0.5">
        <div className="absolute inset-0 rounded-full bg-success-light" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-success-alt" />
      </div>
    );
  }
  return (
    <div className="relative flex-shrink-0 w-4 h-4 mt-0.5">
      <div className="absolute inset-0 rounded-full bg-info-light" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-info" />
    </div>
  );
}

export function RecentActivity({ activities }: Props) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary mb-5">
        Recent Activity
      </h2>
      {activities.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-6">
          No activity yet. Start by finding jobs.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <ActivityDot type={activity.type} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary leading-5">
                  {activity.message}
                </p>
                <p className="text-xs text-text-muted mt-0.5">
                  {activity.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
