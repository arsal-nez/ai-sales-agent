"use client";

import { Users, MessageSquare, TrendingUp, DollarSign, Bot, Clock } from "lucide-react";

interface StatsData {
  overview: {
    totalLeads: number;
    leadsToday: number;
    totalConversations: number;
    activeConversations: number;
    totalMessages: number;
    conversionRate: string;
  };
  ai: {
    totalCalls: number;
    totalCost: string;
    avgLatencyMs: number;
    today: {
      calls: number;
      cost: string;
      avgLatencyMs: number;
    };
  };
}

export default function StatsCards({ data }: { data: StatsData | null }) {
  if (!data) return <StatsCardsSkeleton />;

  const cards = [
    {
      title: "Total Leads",
      value: data.overview.totalLeads,
      subtitle: `+${data.overview.leadsToday} today`,
      icon: Users,
      color: "blue",
    },
    {
      title: "Conversations",
      value: data.overview.totalConversations,
      subtitle: `${data.overview.activeConversations} active`,
      icon: MessageSquare,
      color: "green",
    },
    {
      title: "Conversion Rate",
      value: data.overview.conversionRate,
      subtitle: "Lead to enrollment",
      icon: TrendingUp,
      color: "purple",
    },
    {
      title: "AI Cost (Total)",
      value: data.ai.totalCost,
      subtitle: `${data.ai.totalCalls} calls`,
      icon: DollarSign,
      color: "amber",
    },
    {
      title: "AI Cost (Today)",
      value: data.ai.today.cost,
      subtitle: `${data.ai.today.calls} calls`,
      icon: Bot,
      color: "cyan",
    },
    {
      title: "Avg Latency",
      value: `${data.ai.avgLatencyMs}ms`,
      subtitle: `Today: ${data.ai.today.avgLatencyMs}ms`,
      icon: Clock,
      color: "rose",
    },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    green: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    cyan: "bg-cyan-50 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400",
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {card.title}
            </span>
            <div className={`p-2 rounded-lg ${colorMap[card.color]}`}>
              <card.icon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {card.value}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {card.subtitle}
          </p>
        </div>
      ))}
    </div>
  );
}

function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-4" />
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 mb-2" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
        </div>
      ))}
    </div>
  );
}
