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

const STAGES: { key: keyof FunnelData; label: string; color: string; barColor: string }[] = [
  { key: "new", label: "New", color: "text-gray-600 dark:text-gray-400", barColor: "bg-gray-400 dark:bg-gray-500" },
  { key: "qualifying", label: "Qualifying", color: "text-blue-600 dark:text-blue-400", barColor: "bg-blue-400 dark:bg-blue-500" },
  { key: "qualified", label: "Qualified", color: "text-blue-700 dark:text-blue-300", barColor: "bg-blue-500 dark:bg-blue-400" },
  { key: "pitching", label: "Pitching", color: "text-indigo-600 dark:text-indigo-400", barColor: "bg-indigo-500 dark:bg-indigo-400" },
  { key: "negotiating", label: "Negotiating", color: "text-purple-600 dark:text-purple-400", barColor: "bg-purple-500 dark:bg-purple-400" },
  { key: "converted", label: "Converted", color: "text-emerald-600 dark:text-emerald-400", barColor: "bg-emerald-500 dark:bg-emerald-400" },
  { key: "lost", label: "Lost", color: "text-red-600 dark:text-red-400", barColor: "bg-red-400 dark:bg-red-500" },
  { key: "escalated", label: "Escalated", color: "text-amber-600 dark:text-amber-400", barColor: "bg-amber-500 dark:bg-amber-400" },
];

export default function FunnelChart({ data }: { data: FunnelData | null }) {
  if (!data) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-7 bg-gray-200 dark:bg-gray-700 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const total = Object.values(data).reduce((sum, val) => sum + val, 0);
  const maxVal = Math.max(...Object.values(data), 1);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Sales Funnel</h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded-full">
          {total} total
        </span>
      </div>
      <div className="space-y-3">
        {STAGES.map(({ key, label, color, barColor }) => {
          const count = data[key];
          const pct = total > 0 ? ((count / total) * 100).toFixed(0) : "0";
          return (
            <div key={key} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-medium ${color}`}>{label}</span>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{count} <span className="text-gray-400 font-normal">({pct}%)</span></span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
                  style={{ width: `${(count / maxVal) * 100}%`, minWidth: count > 0 ? "8px" : "0" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
