"use client";

import { useState } from "react";
import { ChatWidget } from "./components/chat-widget";

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Hero Section */}
      <div className="max-w-5xl mx-auto px-6 pt-16 pb-20">
        {/* Header */}
        <nav className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧋</span>
            <span className="font-bold text-lg text-gray-800">MilkTea AI</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Powered by LangGraph + EdgeOne Pages</span>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
            AI 奶茶点单助手
            <br />
            <span className="text-orange-500">对话式购物体验</span>
          </h1>
          <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto">
            基于 LangGraph StateGraph 工作流引擎，实现多步骤订单流程控制。
            支持商品推荐、规格选择、地址确认、订单支付全链路对话式交互。
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            <FeatureCard
              icon="🔄"
              title="LangGraph 工作流"
              desc="StateGraph 控制多步流程，条件路由实现灵活跳转"
            />
            <FeatureCard
              icon="💬"
              title="Human-in-the-Loop"
              desc="关键节点等待用户输入，卡片式 UI 交互"
            />
            <FeatureCard
              icon="💾"
              title="状态持久化"
              desc="Checkpointer 自动保存恢复，跨请求状态无缝衔接"
            />
          </div>

          {/* Architecture */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left mb-12">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Workflow Architecture</h3>
            <div className="font-mono text-xs text-gray-600 leading-relaxed overflow-x-auto">
              <pre className="whitespace-pre">{`START → intent_recognition → [routeByIntent]
  ├── recommend_products → show_specs → select_address → confirm_order → process_payment → complete_order → END
  ├── lookup_order → END
  └── general_chat → END`}</pre>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {["@langchain/langgraph", "Next.js 16", "EdgeOne Pages", "context.store", "SSE Streaming", "TypeScript"].map((tech) => (
              <span key={tech} className="px-3 py-1.5 bg-white rounded-full border border-gray-200 text-xs text-gray-600 shadow-sm">
                {tech}
              </span>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-orange-500 text-white rounded-full text-base font-medium hover:bg-orange-600 transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300"
          >
            <span>🧋</span>
            开始点单体验
          </button>
        </div>
      </div>

      {/* Floating Chat Widget */}
      <ChatWidget open={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 text-left shadow-sm hover:shadow-md transition-shadow">
      <span className="text-2xl mb-3 block">{icon}</span>
      <h3 className="font-semibold text-gray-800 text-sm mb-1">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}
