"use client";

import {
  UserPlus, MessageSquare, AlertTriangle, CreditCard,
  PhoneCall, Bell, XCircle, CheckCircle, ArrowUpRight,
} from "lucide-react";

interface ActivityItem {
  id: string;
  type: string;
  leadName: string;
  createdAt: string;
}

const EVENT_CONFIG: Record<string, { icon: typeof UserPlus; color: string; bg: string }> = {
  LEAD_CREATED: { icon: UserPlus, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20" },
  CONVERSATION_STARTED: { icon: MessageSquare, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  CONVERSATION_CLOSED: { icon: CheckCircle, color: "text-gray-500 dark:text-gray-400", bg: "bg-gray-50 dark:bg-gray-800" },
  QUALIFICATION_UPDATED: { icon: ArrowUpRight, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-900/20" },
  ESCALATION_TRIGGERED: { icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-900/20" },
  PAYMENT_LINK_CREATED: { icon: CreditCard, color: "text-emerald-700 dark:text-emerald-300", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  CALLBACK_BOOKED: { icon: PhoneCall, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-900/20" },
  FOLLOWUP_SCHEDULED: { icon: Bell, color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-50 dark:bg-cyan-900/20" },
  FOLLOWUP_SENT: { icon: Bell, color: "text-cyan-700 dark:text-cyan-300", bg: "bg-cyan-50 dark:bg-cyan-900/20" },
  OPT_OUT: { icon: XCircle, color: "text-red-500 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20" },
  CONSENT_UPDATED: { icon: CheckCircle, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-50 dark:bg-teal-900/20" },
};

function formatEventType(type: string): string {
  return type.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function RecentActivity({ activities }: { activities: ActivityItem[] | null }) {
  if (!activities) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-36 mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-9 h-9 bg-gray-200 dark:bg-gray-700 rounded-xl" />
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">{activities.length} events</span>
      </div>
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const cfg = EVENT_CONFIG[activity.type] ?? { icon: CheckCircle, color: "text-gray-500", bg: "bg-gray-50 dark:bg-gray-800" };
            const Icon = cfg.icon;
            return (
              <div key={activity.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-4 h-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-gray-100 truncate">
                    <span className="font-medium">{activity.leadName}</span>
                    <span className="text-gray-400 dark:text-gray-500 mx-1.5">·</span>
                    <span className="text-gray-500 dark:text-gray-400">{formatEventType(activity.type)}</span>
                  </p>
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap flex-shrink-0">{timeAgo(activity.createdAt)}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
