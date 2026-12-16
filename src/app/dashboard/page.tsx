"use client";

import { useState, useEffect, useCallback } from "react";
import { GraduationCap, RefreshCw, FileText, Users, BarChart3, ChevronRight, Download, AlertCircle } from "lucide-react";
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

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    if (line.startsWith("## ")) {
      return <h3 key={i} className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">{line.slice(3)}</h3>;
    }
    if (line.startsWith("### ")) {
      return <h4 key={i} className="text-base font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2">{line.slice(4)}</h4>;
    }
    if (line.startsWith("# ")) {
      return <h2 key={i} className="text-xl font-bold text-gray-900 dark:text-white mt-4 mb-3">{line.slice(2)}</h2>;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const content = line.slice(2);
      const parts = content.split(/(\*\*[^*]+\*\*)/g);
      return (
        <li key={i} className="ml-4 text-sm text-gray-700 dark:text-gray-300 mb-1 list-disc">
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j} className="font-semibold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>
              : part
          )}
        </li>
      );
    }
    if (/^\d+\.\s/.test(line)) {
      const content = line.replace(/^\d+\.\s/, "");
      const parts = content.split(/(\*\*[^*]+\*\*)/g);
      return (
        <li key={i} className="ml-4 text-sm text-gray-700 dark:text-gray-300 mb-1 list-decimal">
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j} className="font-semibold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>
              : part
          )}
        </li>
      );
    }
    if (line.trim() === "") return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="text-sm text-gray-700 dark:text-gray-300 mb-1 leading-relaxed">
        {parts.map((part, j) =>
          part.startsWith("**") && part.endsWith("**")
            ? <strong key={j} className="font-semibold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>
            : part
        )}
      </p>
    );
  });
}

const FOLLOWUP_COLORS: Record<string, string> = {
  SCHEDULED: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800",
  SENT: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
  FAILED: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
  CANCELLED: "bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
};

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) setData(await res.json());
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
    setReportError(null);
    try {
      const res = await fetch("/api/admin/generate-report", { method: "POST" });
      if (res.ok) {
        const json = await res.json();
        setReport(json.report);
      } else {
        setReportError("Failed to generate report. Please try again.");
      }
    } catch (err) {
      console.error("Failed to generate report:", err);
      setReportError("Network error. Please check your connection.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md dark:bg-gray-900/90 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Sales Dashboard</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">SkillSprint Academy</p>
              </div>
            </a>
            <nav className="hidden md:flex items-center gap-1">
              <a href="/dashboard" className="px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <BarChart3 className="w-4 h-4 inline mr-1.5 -mt-0.5" />Overview
              </a>
              <a href="/dashboard/leads" className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Users className="w-4 h-4 inline mr-1.5 -mt-0.5" />Leads
              </a>
            </nav>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchData} disabled={isRefreshing}
              className="flex items-center gap-1.5 text-sm bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50">
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button onClick={generateReport} disabled={isGeneratingReport}
              className="flex items-center gap-1.5 text-sm bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 rounded-lg text-white hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 shadow-md shadow-blue-600/20">
              <FileText className="w-3.5 h-3.5" />
              {isGeneratingReport ? "Generating..." : "Generate Report"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <StatsCards data={data} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FunnelChart data={data?.funnel ?? null} />
          <RecentActivity activities={data?.recentActivity ?? null} />
        </div>

        {/* Follow-up Stats */}
        {data?.followUps && Object.keys(data.followUps).length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Follow-up Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(data.followUps).map(([status, count]) => (
                <div key={status} className={`text-center p-4 rounded-xl border ${FOLLOWUP_COLORS[status] ?? "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"}`}>
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-xs font-medium mt-1 capitalize">{status.toLowerCase()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Leads quick access */}
        <a href="/dashboard/leads"
          className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">View All Leads</span>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage leads, view conversations, and track progress</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
        </a>

        {/* Report error */}
        {reportError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-400">{reportError}</p>
          </div>
        )}

        {/* AI-Generated Report */}
        {report && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-white" />
                <div>
                  <h3 className="text-base font-semibold text-white">Daily Management Report</h3>
                  <p className="text-xs text-blue-100">AI-generated from live data</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const blob = new Blob([report], { type: "text/markdown" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `report-${new Date().toISOString().split("T")[0]}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-1.5 text-xs bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
            <div className="px-6 py-5 max-h-[600px] overflow-y-auto">
              {renderMarkdown(report)}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
