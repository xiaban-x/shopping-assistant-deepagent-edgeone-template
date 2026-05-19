"use client";

import { useState } from "react";

interface PaymentCardProps {
  orderId: string;
  amount: number;
  methods: string[];
  onPay: (method: string) => void;
}

const METHOD_INFO: Record<string, { label: string; icon: string; color: string }> = {
  wechat_pay: { label: "微信支付", icon: "💚", color: "bg-green-500" },
  alipay: { label: "支付宝", icon: "💙", color: "bg-blue-500" },
};

export function PaymentCard({ orderId, amount, methods, onPay }: PaymentCardProps) {
  const [selected, setSelected] = useState(methods[0] || "wechat_pay");
  const [paying, setPaying] = useState(false);

  const handlePay = () => {
    setPaying(true);
    // Simulate brief payment delay
    setTimeout(() => {
      onPay(selected);
    }, 1500);
  };

  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-100 bg-white shadow-sm p-4 my-2">
      <h3 className="font-semibold text-base text-gray-900 mb-1">
        💳 支付订单
      </h3>
      <p className="text-xs text-gray-400 mb-3">订单号：{orderId}</p>

      {/* Amount */}
      <div className="text-center py-3 mb-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500">支付金额</p>
        <p className="text-2xl font-bold text-orange-500 mt-1">¥{amount}</p>
      </div>

      {/* Payment methods */}
      <div className="space-y-2 mb-4">
        {methods.map((method) => {
          const info = METHOD_INFO[method] || { label: method, icon: "💰", color: "bg-gray-500" };
          return (
            <button
              key={method}
              onClick={() => setSelected(method)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                selected === method
                  ? "border-orange-300 bg-orange-50"
                  : "border-gray-100 hover:bg-gray-50"
              }`}
            >
              <span className="text-xl">{info.icon}</span>
              <span className="text-sm text-gray-800 font-medium">{info.label}</span>
              {selected === method && (
                <span className="ml-auto text-orange-500 text-sm">✓</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pay button */}
      <button
        onClick={handlePay}
        disabled={paying}
        className={`w-full py-2.5 rounded-full text-sm font-medium transition-colors ${
          paying
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-orange-500 text-white hover:bg-orange-600"
        }`}
      >
        {paying ? "支付处理中..." : `确认支付 ¥${amount}`}
      </button>
    </div>
  );
}
