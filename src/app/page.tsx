import { Suspense } from "react";
import ChatWidget from "@/components/chat/ChatWidget";
import OpenChatButton from "@/components/OpenChatButton";
import { GraduationCap, Zap, Users, BarChart3, Shield, Clock, ArrowRight, Sparkles, Target, MessageCircle, ExternalLink } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md dark:bg-gray-900/90 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">SkillSprint Academy</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Upskill. Transform. Succeed.</p>
            </div>
          </div>
          <a href="/dashboard" className="flex items-center gap-2 text-sm bg-gray-900 dark:bg-white dark:text-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors font-medium">
            <BarChart3 className="w-4 h-4" />
            Dashboard
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-1.5 rounded-full text-sm font-medium mb-8 ring-1 ring-blue-100 dark:ring-blue-800">
              <Sparkles className="w-4 h-4" />
              Autonomous AI Sales Agent Demo
            </div>
            <h2 className="text-4xl sm:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-[1.1] tracking-tight">
              Your Personal Career
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Transformation Guide</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Chat with Sprint, our AI sales assistant, to explore tech career tracks. Get personalized recommendations, pricing, discounts, and enrollment support — all powered by GPT-4.1 with autonomous function calling.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700">
                <Target className="w-4 h-4 text-blue-500" />
                Lead Qualification
              </span>
              <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700">
                <MessageCircle className="w-4 h-4 text-emerald-500" />
                Objection Handling
              </span>
              <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700">
                <Zap className="w-4 h-4 text-amber-500" />
                Payment Links
              </span>
              <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700">
                <Shield className="w-4 h-4 text-purple-500" />
                Policy Enforcement
              </span>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Users, title: "Personalized Guidance", desc: "AI understands your background, goals, and budget to recommend the perfect track.", gradient: "from-blue-500 to-blue-600", href: "/dashboard/leads" },
              { icon: BarChart3, title: "Real-time Analytics", desc: "Every interaction generates business intelligence with AI-written daily reports.", gradient: "from-emerald-500 to-emerald-600", href: "/dashboard" },
              { icon: Shield, title: "Policy Compliant", desc: "Discount caps enforced server-side. Unauthorized deals auto-escalate to humans.", gradient: "from-purple-500 to-purple-600", href: "/dashboard" },
              { icon: Zap, title: "11 AI Tools", desc: "Function calling with RAG retrieval, payment links, follow-ups, and escalation.", gradient: "from-amber-500 to-amber-600", href: "/dashboard" },
              { icon: Clock, title: "Autonomous Follow-ups", desc: "Smart, context-aware follow-ups via email that respect consent and preferences.", gradient: "from-rose-500 to-rose-600", href: "/dashboard" },
              { icon: GraduationCap, title: "3 Career Tracks", desc: "Data Analytics, Full-Stack, and AI/ML — each in self-paced and mentor-led tiers.", gradient: "from-indigo-500 to-indigo-600", href: "/dashboard/leads" },
            ].map((feature) => (
              <a key={feature.title} href={feature.href} className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg hover:-translate-y-0.5 transition-all group block">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center shadow-lg shadow-gray-200/50 dark:shadow-none`}>
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-gray-500 dark:group-hover:text-gray-400 transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
            <div className="relative">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">Try the AI Sales Agent</h3>
              <p className="text-blue-100 max-w-lg mx-auto mb-6">Start a conversation with Sprint, our AI sales assistant. Ask about courses, pricing, discounts, or enrollment.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
                <OpenChatButton />
                <a href="/dashboard" className="inline-flex items-center gap-2 text-white font-medium px-6 py-3 rounded-xl border border-white/30 hover:bg-white/10 transition-colors">
                  <BarChart3 className="w-5 h-5" />
                  View Dashboard
                </a>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-blue-200">
                <ArrowRight className="w-4 h-4" />
                Demo with synthetic data — no real payments or contacts
              </div>
            </div>
          </div>
        </section>
      </main>

      <Suspense>
        <ChatWidget />
      </Suspense>
    </div>
  );
}
