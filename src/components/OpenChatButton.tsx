"use client";

import { MessageCircle } from "lucide-react";

export default function OpenChatButton() {
  return (
    <button
      onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}
      className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg cursor-pointer"
    >
      <MessageCircle className="w-5 h-5" />
      Start a Conversation
    </button>
  );
}
