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

const EVENT_ICONS: Record<string, { icon: typeof UserPlus; color: string }> = {
  LEAD_CREATED: { icon: UserPlus, color: "text-blue-500" },
  CONVERSATION_STARTED: { icon: MessageSquare, color: "text-green-500" },
  CONVERSATION_CLOSED: { icon: CheckCircle, color: "text-gray-500" },
  QUALIFICATION_UPDATED: { icon: ArrowUpRight, color: "text-indigo-500" },
  ESCALATION_TRIGGERED: { icon: AlertTriangle, color: "text-amber-500" },
  PAYMENT_LINK_CREATED: { icon: CreditCard, color: "text-green-600" },
  CALLBACK_BOOKED: { icon: PhoneCall, color: "text-purple-500" },
  FOLLOWUP_SCHEDULED: { icon: Bell, color: "text-cyan-500" },
  FOLLOWUP_SENT: { icon: Bell, color: "text-cyan-600" },
  OPT_OUT: { icon: XCircle, color: "text-red-500" },
  CONSENT_UPDATED: { icon: CheckCircle, color: "text-teal-500" },
};

function formatEventType(type: string): string {
  return type.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export default function RecentActivity({ activities }: { activities: ActivityItem[] | null }) {
  if (!activities) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-36 mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full" />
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
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Recent Activity
      </h3>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const eventInfo = EVENT_ICONS[activity.type] ?? {
              icon: CheckCircle,
              color: "text-gray-500",
            };
            const Icon = eventInfo.icon;
            return (
              <div key={activity.id} className="flex items-start gap-3">
                <div className={`mt-0.5 ${eventInfo.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    <span className="font-medium">{activity.leadName}</span>{" "}
                    <span className="text-gray-500 dark:text-gray-400">
                      — {formatEventType(activity.type)}
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {new Date(activity.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
