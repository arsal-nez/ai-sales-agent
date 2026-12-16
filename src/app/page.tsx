import { Suspense } from "react";
import ChatWidget from "@/components/chat/ChatWidget";
import { GraduationCap, Zap, Users, BarChart3, Shield, Clock } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                SkillSprint Academy
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Upskill. Transform. Succeed.
              </p>
            </div>
          </div>
          <a
            href="/dashboard"
            className="text-sm bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            Admin Dashboard
          </a>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            AI-Powered Sales Agent Demo
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Your Personal Career
            <br />
            <span className="text-blue-600 dark:text-blue-400">Transformation Guide</span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Chat with Sprint, our AI assistant, to explore tech career tracks in Data Analytics,
            Full-Stack Development, and AI/ML. Get personalized recommendations, pricing, and
            enrollment support — 24/7.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Users,
              title: "Personalized Guidance",
              desc: "AI understands your background, goals, and budget to recommend the perfect track.",
            },
            {
              icon: BarChart3,
              title: "Data-Driven Insights",
              desc: "Every interaction generates business intelligence and actionable reports.",
            },
            {
              icon: Shield,
              title: "Policy Compliant",
              desc: "Discount policies enforced server-side. No unauthorized deals — escalation built in.",
            },
            {
              icon: Zap,
              title: "Instant Responses",
              desc: "No more waiting for a callback. Get answers about courses, pricing, and enrollment now.",
            },
            {
              icon: Clock,
              title: "Autonomous Follow-ups",
              desc: "Smart, context-aware follow-ups that respect your preferences and consent.",
            },
            {
              icon: GraduationCap,
              title: "3 Career Tracks",
              desc: "Data Analytics, Full-Stack, and AI/ML — each in self-paced and mentor-led tiers.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            Try the AI sales agent — click the chat bubble in the bottom right corner
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            This is a demo with synthetic data. No real payments or customer contacts.
          </p>
        </div>
      </main>

      {/* Chat Widget */}
      <Suspense>
        <ChatWidget />
      </Suspense>
    </div>
  );
}
