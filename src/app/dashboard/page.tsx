"use client";

import { useState, useEffect, useCallback } from "react";
import { GraduationCap, RefreshCw, FileText } from "lucide-react";
import StatsCards from "@/components/dashboard/StatsCards";
import FunnelChart from "@/components/dashboard/FunnelChart";
import RecentActivity from "@/components/dashboard/RecentActivity";

interface AnalyticsData {
  overview: {
    totalLeads: number;
    leadsToday: number;
    totalConversations: number;
    activeConversations: number;
    totalMessages: number;
    conversionRate: string;
  };
  funnel: {
    new: number;
    qualifying: number;
    qualified: number;
    pitching: number;
    negotiating: number;
    converted: number;
    lost: number;
    escalated: number;
  };
  ai: {
    totalCalls: number;
    totalCost: string;
    totalTokens: number;
    avgLatencyMs: number;
    avgCostPerCall: string;
    today: {
      calls: number;
      cost: string;
      tokens: number;
      avgLatencyMs: number;
    };
  };
  followUps: Record<string, number>;
  events: Record<string, number>;
  recentActivity: Array<{
    id: string;
    type: string;
    leadName: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const generateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch("/api/cron/daily-report");
      if (res.ok) {
        const json = await res.json();
        setReport(json.report);
      }
    } catch (err) {
      console.error("Failed to generate report:", err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="border-b bg-white dark:bg-gray-900 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Sales Dashboard
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  SkillSprint Academy
                </p>
              </div>
            </a>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchData}
              disabled={isRefreshing}
              className="flex items-center gap-2 text-sm bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={generateReport}
              disabled={isGeneratingReport}
              className="flex items-center gap-2 text-sm bg-blue-600 px-4 py-2 rounded-lg text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              {isGeneratingReport ? "Generating..." : "Generate Report"}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <StatsCards data={data} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <FunnelChart data={data?.funnel ?? null} />
          <RecentActivity activities={data?.recentActivity ?? null} />
        </div>

        {/* Follow-up Stats */}
        {data?.followUps && Object.keys(data.followUps).length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Follow-up Status
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(data.followUps).map(([status, count]) => (
                <div key={status} className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {count}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                    {status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI-Generated Report */}
        {report && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Daily Management Report
            </h3>
            <div className="prose dark:prose-invert max-w-none text-sm">
              <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                {report}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
