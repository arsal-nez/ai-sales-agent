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

const COLOR_MAP: Record<string, { bg: string; icon: string; ring: string }> = {
  blue: { bg: "bg-blue-50 dark:bg-blue-900/20", icon: "text-blue-600 dark:text-blue-400", ring: "ring-blue-100 dark:ring-blue-900/40" },
  green: { bg: "bg-emerald-50 dark:bg-emerald-900/20", icon: "text-emerald-600 dark:text-emerald-400", ring: "ring-emerald-100 dark:ring-emerald-900/40" },
  purple: { bg: "bg-purple-50 dark:bg-purple-900/20", icon: "text-purple-600 dark:text-purple-400", ring: "ring-purple-100 dark:ring-purple-900/40" },
  amber: { bg: "bg-amber-50 dark:bg-amber-900/20", icon: "text-amber-600 dark:text-amber-400", ring: "ring-amber-100 dark:ring-amber-900/40" },
  cyan: { bg: "bg-cyan-50 dark:bg-cyan-900/20", icon: "text-cyan-600 dark:text-cyan-400", ring: "ring-cyan-100 dark:ring-cyan-900/40" },
  rose: { bg: "bg-rose-50 dark:bg-rose-900/20", icon: "text-rose-600 dark:text-rose-400", ring: "ring-rose-100 dark:ring-rose-900/40" },
};

export default function StatsCards({ data }: { data: StatsData | null }) {
  if (!data) return <StatsCardsSkeleton />;

  const cards = [
    { title: "Total Leads", value: data.overview.totalLeads, subtitle: `+${data.overview.leadsToday} today`, icon: Users, color: "blue" },
    { title: "Conversations", value: data.overview.totalConversations, subtitle: `${data.overview.activeConversations} active`, icon: MessageSquare, color: "green" },
    { title: "Conversion Rate", value: data.overview.conversionRate, subtitle: "Lead → enrollment", icon: TrendingUp, color: "purple" },
    { title: "AI Cost (Total)", value: data.ai.totalCost, subtitle: `${data.ai.totalCalls} calls`, icon: DollarSign, color: "amber" },
    { title: "AI Cost (Today)", value: data.ai.today.cost, subtitle: `${data.ai.today.calls} calls`, icon: Bot, color: "cyan" },
    { title: "Avg Latency", value: `${data.ai.avgLatencyMs}ms`, subtitle: `Today: ${data.ai.today.avgLatencyMs}ms`, icon: Clock, color: "rose" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => {
        const c = COLOR_MAP[card.color];
        return (
          <div key={card.title} className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">{card.title}</span>
              <div className={`p-2 rounded-xl ${c.bg} ring-1 ${c.ring}`}>
                <card.icon className={`w-4 h-4 ${c.icon}`} />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{card.value}</div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{card.subtitle}</p>
          </div>
        );
      })}
    </div>
  );
}

function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 animate-pulse">
          <div className="flex justify-between mb-3">
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          </div>
          <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-2" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
        </div>
      ))}
    </div>
  );
}
