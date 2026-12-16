"use client";

import { useState, useEffect } from "react";
import { GraduationCap, ChevronRight, Mail, Phone, Calendar } from "lucide-react";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  segment: string | null;
  source: string;
  consentStatus: string;
  createdAt: string;
  state: {
    qualificationScore: number;
    stage: string;
    recommendedProduct: string | null;
    recommendedTier: string | null;
  } | null;
  _count: { conversations: number; followUps: number };
}

const STAGE_COLORS: Record<string, string> = {
  NEW: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  QUALIFYING: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  QUALIFIED: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  PITCHING: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  NEGOTIATING: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  CONVERTED: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  LOST: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  ESCALATED: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leads?limit=50")
      .then((res) => res.json())
      .then((data) => {
        setLeads(data.leads ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="border-b bg-white dark:bg-gray-900 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Leads</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">SkillSprint Academy</p>
              </div>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 animate-pulse">
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-3" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64" />
              </div>
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No leads yet.</p>
            <p className="text-sm mt-2">Start a conversation on the homepage to create leads.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{lead.name}</h3>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          STAGE_COLORS[lead.state?.stage ?? "NEW"]
                        }`}
                      >
                        {lead.state?.stage ?? "NEW"}
                      </span>
                      {lead.state && lead.state.qualificationScore > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Score: {lead.state.qualificationScore}/100
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {lead.email}
                      </span>
                      {lead.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {lead.phone}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                      <span>{lead._count.conversations} conversations</span>
                    </div>
                    {lead.state?.recommendedProduct && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        Recommended: {lead.state.recommendedProduct} ({lead.state.recommendedTier})
                      </p>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
