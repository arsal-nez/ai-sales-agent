"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Minimize2, Maximize2 } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatState {
  leadId: string | null;
  conversationId: string | null;
  name: string;
  email: string;
  isIdentified: boolean;
}

export default function ChatWidget() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content:
            "Hi there! I'm Sprint, your guide at SkillSprint Academy. I can help you find the perfect tech course — whether you're switching careers, upskilling, or exploring AI/ML. What brings you here today?",
          timestamp: new Date(),
        },
      ]);
      setInitialized(true);
    }
  }, [initialized]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [chatState, setChatState] = useState<ChatState>({
    leadId: null,
    conversationId: null,
    name: "",
    email: "",
    isIdentified: false,
  });
  const [showIdentify, setShowIdentify] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          leadId: chatState.leadId,
          conversationId: chatState.conversationId,
          name: chatState.name || undefined,
          email: chatState.email || undefined,
        }),
      });

      const data = await res.json();

      if (data.leadId) {
        setChatState((prev) => ({
          ...prev,
          leadId: data.leadId,
          conversationId: data.conversationId,
        }));
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message ?? data.error ?? "Sorry, something went wrong.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again in a moment!",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIdentify = () => {
    if (chatState.name && chatState.email) {
      setChatState((prev) => ({ ...prev, isIdentified: true }));
      setShowIdentify(false);
    }
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-colors z-50"
      >
        <Bot className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold">Sprint</h3>
            <p className="text-xs text-blue-100">SkillSprint Academy</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!chatState.isIdentified && (
            <button
              onClick={() => setShowIdentify(!showIdentify)}
              className="text-xs bg-blue-500 px-3 py-1 rounded-full hover:bg-blue-400 transition-colors"
            >
              Identify
            </button>
          )}
          <button onClick={() => setIsMinimized(true)} className="hover:bg-blue-500 p-1 rounded">
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Identify form */}
      {showIdentify && (
        <div className="p-3 bg-blue-50 dark:bg-gray-800 border-b">
          <input
            type="text"
            placeholder="Your name"
            value={chatState.name}
            onChange={(e) => setChatState((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full mb-2 px-3 py-1.5 text-sm border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
          <input
            type="email"
            placeholder="Your email"
            value={chatState.email}
            onChange={(e) => setChatState((prev) => ({ ...prev, email: e.target.value }))}
            className="w-full mb-2 px-3 py-1.5 text-sm border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
          <button
            onClick={handleIdentify}
            disabled={!chatState.name || !chatState.email}
            className="w-full bg-blue-600 text-white py-1.5 text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Continue
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === "user"
                  ? "bg-gray-200 dark:bg-gray-700"
                  : "bg-blue-100 dark:bg-blue-900"
              }`}
            >
              {msg.role === "user" ? (
                <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              ) : (
                <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              )}
            </div>
            <div
              className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-md"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-md">
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t dark:border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2.5 border rounded-xl text-sm bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
