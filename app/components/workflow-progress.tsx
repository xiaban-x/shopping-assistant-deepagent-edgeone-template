"use client";

interface WorkflowProgressProps {
  currentStep: string;
}

const WORKFLOW_STEPS = [
  { key: "recommend_products", label: "选饮品", icon: "🧋" },
  { key: "show_specs", label: "选规格", icon: "🎛️" },
  { key: "select_address", label: "选地址", icon: "📍" },
  { key: "confirm_order", label: "确认单", icon: "📋" },
  { key: "process_payment", label: "去支付", icon: "💳" },
  { key: "complete_order", label: "已完成", icon: "✅" },
];

export function WorkflowProgress({ currentStep }: WorkflowProgressProps) {
  const currentIdx = WORKFLOW_STEPS.findIndex((s) => s.key === currentStep);

  // Don't show for non-order flows
  if (currentIdx === -1) return null;

  return (
    <div className="w-full px-4 py-2 bg-white border-b border-gray-100">
      <div className="flex items-center justify-between max-w-md mx-auto">
        {WORKFLOW_STEPS.map((step, idx) => (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                  idx < currentIdx
                    ? "bg-green-100 text-green-600"
                    : idx === currentIdx
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {idx < currentIdx ? "✓" : step.icon}
              </div>
              <span
                className={`text-[9px] mt-0.5 ${
                  idx <= currentIdx ? "text-gray-700" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < WORKFLOW_STEPS.length - 1 && (
              <div
                className={`w-4 h-0.5 mx-0.5 mt-[-8px] ${
                  idx < currentIdx ? "bg-green-300" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
