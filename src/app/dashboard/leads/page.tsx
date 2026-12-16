"use client";

import { useState, useEffect } from "react";
import { GraduationCap, Mail, Phone, Calendar, Users, BarChart3, MessageSquare, Bell, ArrowLeft, ChevronDown, Search, Target } from "lucide-react";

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
    lastObjection: string | null;
    conversionScore: number;
  } | null;
  _count: { conversations: number; followUps: number };
}

interface Conversation {
  id: string;
  channel: string;
  status: string;
  summary: string | null;
  startedAt: string;
  messages: Array<{ id: string; role: string; content: string; createdAt: string }>;
}

const STAGE_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  NEW: { bg: "bg-gray-100 dark:bg-gray-700", text: "text-gray-700 dark:text-gray-300", dot: "bg-gray-400" },
  QUALIFYING: { bg: "bg-blue-50 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300", dot: "bg-blue-400" },
  QUALIFIED: { bg: "bg-blue-100 dark:bg-blue-900/40", text: "text-blue-800 dark:text-blue-200", dot: "bg-blue-500" },
  PITCHING: { bg: "bg-indigo-50 dark:bg-indigo-900/30", text: "text-indigo-700 dark:text-indigo-300", dot: "bg-indigo-500" },
  NEGOTIATING: { bg: "bg-purple-50 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-300", dot: "bg-purple-500" },
  CONVERTED: { bg: "bg-emerald-50 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
  LOST: { bg: "bg-red-50 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", dot: "bg-red-400" },
  ESCALATED: { bg: "bg-amber-50 dark:bg-amber-900/30", text: "text-amber-700 dark:text-amber-300", dot: "bg-amber-500" },
};

const SEGMENT_LABELS: Record<string, string> = {
  STUDENT: "Student",
  WORKING_PROFESSIONAL: "Professional",
  CAREER_SWITCHER: "Career Switcher",
};

const ALL_STAGES = ["ALL", "NEW", "QUALIFYING", "QUALIFIED", "PITCHING", "NEGOTIATING", "CONVERTED", "LOST", "ESCALATED"];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);

  useEffect(() => {
    fetch("/api/leads?limit=50")
      .then((res) => res.json())
      .then((data) => { setLeads(data.leads ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const loadConversations = async (lead: Lead) => {
    setSelectedLead(lead);
    setLoadingConvs(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}/conversations`);
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
      }
    } catch { /* ignore */ }
    setLoadingConvs(false);
  };

  const filtered = leads.filter((lead) => {
    const matchesStage = stageFilter === "ALL" || lead.state?.stage === stageFilter;
    const matchesSearch = !search || lead.name.toLowerCase().includes(search.toLowerCase()) || lead.email.toLowerCase().includes(search.toLowerCase());
    return matchesStage && matchesSearch;
  });

  const stageCounts = leads.reduce<Record<string, number>>((acc, lead) => {
    const stage = lead.state?.stage ?? "NEW";
    acc[stage] = (acc[stage] ?? 0) + 1;
    return acc;
  }, {});

  if (selectedLead) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md dark:bg-gray-900/90 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
            <button onClick={() => { setSelectedLead(null); setConversations([]); }} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">{selectedLead.name}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">{selectedLead.email}</p>
            </div>
            {selectedLead.state && (
              <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 ${STAGE_STYLES[selectedLead.state.stage]?.bg} ${STAGE_STYLES[selectedLead.state.stage]?.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${STAGE_STYLES[selectedLead.state.stage]?.dot}`} />
                {selectedLead.state.stage}
              </span>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Lead details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Profile</h4>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Mail className="w-4 h-4" /> {selectedLead.email}</div>
                {selectedLead.phone && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Phone className="w-4 h-4" /> {selectedLead.phone}</div>}
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Calendar className="w-4 h-4" /> {new Date(selectedLead.createdAt).toLocaleDateString()}</div>
                {selectedLead.segment && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Users className="w-4 h-4" /> {SEGMENT_LABELS[selectedLead.segment] ?? selectedLead.segment}</div>}
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Scores</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1"><span className="text-gray-500">Qualification</span><span className="font-medium text-gray-700 dark:text-gray-300">{selectedLead.state?.qualificationScore ?? 0}/100</span></div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-blue-500 rounded-full h-2 transition-all" style={{ width: `${selectedLead.state?.qualificationScore ?? 0}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1"><span className="text-gray-500">Conversion</span><span className="font-medium text-gray-700 dark:text-gray-300">{selectedLead.state?.conversionScore ?? 0}/100</span></div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-emerald-500 rounded-full h-2 transition-all" style={{ width: `${selectedLead.state?.conversionScore ?? 0}%` }} /></div>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Recommendation</h4>
              {selectedLead.state?.recommendedProduct ? (
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{selectedLead.state.recommendedProduct}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">{selectedLead.state.recommendedTier}</p>
                  {selectedLead.state.lastObjection && (
                    <div className="mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <p className="text-xs text-amber-700 dark:text-amber-400">Last objection: {selectedLead.state.lastObjection}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">Not yet recommended</p>
              )}
            </div>
          </div>

          {/* Conversations */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-gray-400" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">Conversations</h3>
              <span className="text-xs text-gray-400 ml-1">({conversations.length})</span>
            </div>
            <div className="p-6">
              {loadingConvs ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">No conversations yet</p>
              ) : (
                <div className="space-y-6">
                  {conversations.map((conv) => (
                    <div key={conv.id} className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${conv.status === "ACTIVE" ? "bg-emerald-400" : "bg-gray-400"}`} />
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{conv.channel}</span>
                        </div>
                        <span className="text-xs text-gray-400">{new Date(conv.startedAt).toLocaleString()}</span>
                      </div>
                      {conv.summary && (
                        <div className="px-4 py-2 bg-blue-50/50 dark:bg-blue-900/10 border-b border-gray-100 dark:border-gray-800">
                          <p className="text-xs text-blue-700 dark:text-blue-400 italic">{conv.summary}</p>
                        </div>
                      )}
                      <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                        {conv.messages.map((msg) => (
                          <div key={msg.id} className={`flex gap-2.5 ${msg.role === "USER" ? "flex-row-reverse" : ""}`}>
                            <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                              msg.role === "USER"
                                ? "bg-blue-600 text-white rounded-tr-sm"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm"
                            }`}>
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md dark:bg-gray-900/90 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Leads</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">SkillSprint Academy</p>
              </div>
            </a>
            <nav className="hidden md:flex items-center gap-1">
              <a href="/dashboard" className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <BarChart3 className="w-4 h-4 inline mr-1.5 -mt-0.5" />Overview
              </a>
              <a href="/dashboard/leads" className="px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <Users className="w-4 h-4 inline mr-1.5 -mt-0.5" />Leads
              </a>
            </nav>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            {leads.length} leads
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {ALL_STAGES.map((stage) => {
              const count = stage === "ALL" ? leads.length : (stageCounts[stage] ?? 0);
              const isActive = stageFilter === stage;
              return (
                <button
                  key={stage}
                  onClick={() => setStageFilter(stage)}
                  className={`text-xs px-3 py-2 rounded-lg whitespace-nowrap transition-all font-medium ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  {stage === "ALL" ? "All" : stage.charAt(0) + stage.slice(1).toLowerCase()} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl p-5 animate-pulse border border-gray-100 dark:border-gray-800">
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-3" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Target className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-lg text-gray-500 dark:text-gray-400 font-medium">No leads found</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              {search || stageFilter !== "ALL" ? "Try adjusting your filters" : "Start a conversation on the homepage to create leads"}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((lead) => {
              const style = STAGE_STYLES[lead.state?.stage ?? "NEW"];
              return (
                <button
                  key={lead.id}
                  onClick={() => loadConversations(lead)}
                  className="w-full text-left bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">{lead.name}</h3>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1 ${style?.bg} ${style?.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${style?.dot}`} />
                          {lead.state?.stage ?? "NEW"}
                        </span>
                        {lead.state && lead.state.qualificationScore > 0 && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">{lead.state.qualificationScore}/100</span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1 truncate"><Mail className="w-3.5 h-3.5 flex-shrink-0" /> {lead.email}</span>
                        {lead.phone && <span className="flex items-center gap-1 hidden sm:flex"><Phone className="w-3.5 h-3.5" /> {lead.phone}</span>}
                        <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {lead._count.conversations}</span>
                        {lead._count.followUps > 0 && <span className="flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> {lead._count.followUps}</span>}
                      </div>
                      {lead.state?.recommendedProduct && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1.5">
                          {lead.state.recommendedProduct} ({lead.state.recommendedTier})
                        </p>
                      )}
                    </div>
                    <ChevronDown className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-blue-500 transition-colors -rotate-90 flex-shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
