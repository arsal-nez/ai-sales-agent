"use client";

interface FunnelData {
  new: number;
  qualifying: number;
  qualified: number;
  pitching: number;
  negotiating: number;
  converted: number;
  lost: number;
  escalated: number;
}

const STAGE_COLORS: Record<string, string> = {
  new: "bg-gray-400",
  qualifying: "bg-blue-400",
  qualified: "bg-blue-500",
  pitching: "bg-indigo-500",
  negotiating: "bg-purple-500",
  converted: "bg-green-500",
  lost: "bg-red-400",
  escalated: "bg-amber-500",
};

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  qualifying: "Qualifying",
  qualified: "Qualified",
  pitching: "Pitching",
  negotiating: "Negotiating",
  converted: "Converted",
  lost: "Lost",
  escalated: "Escalated",
};

export default function FunnelChart({ data }: { data: FunnelData | null }) {
  if (!data) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-6" />
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 dark:bg-gray-700 rounded" />
          ))}
        </div>
      </div>
    );
  }

  const total = Object.values(data).reduce((sum, val) => sum + val, 0);
  const maxVal = Math.max(...Object.values(data), 1);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Sales Funnel
      </h3>
      <div className="space-y-3">
        {Object.entries(data).map(([stage, count]) => (
          <div key={stage} className="flex items-center gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400 w-24 text-right">
              {STAGE_LABELS[stage]}
            </span>
            <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-8 relative overflow-hidden">
              <div
                className={`h-full rounded-full ${STAGE_COLORS[stage]} transition-all duration-500`}
                style={{ width: `${(count / maxVal) * 100}%`, minWidth: count > 0 ? "24px" : "0" }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-700 dark:text-gray-300">
                {count} {total > 0 ? `(${((count / total) * 100).toFixed(0)}%)` : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
