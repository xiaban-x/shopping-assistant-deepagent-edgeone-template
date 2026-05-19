"use client";

interface Order {
  orderId: string;
  items: { productName: string; shopName: string }[];
  totalAmount: number;
  status: string;
  estimatedDelivery?: string;
  paymentMethod?: string;
}

const STATUS_STEPS = [
  { key: "paid", label: "已支付", icon: "✅" },
  { key: "preparing", label: "制作中", icon: "👨‍🍳" },
  { key: "delivering", label: "配送中", icon: "🛵" },
  { key: "completed", label: "已送达", icon: "🎉" },
];

interface OrderStatusProps {
  order: Order;
}

export function OrderStatus({ order }: OrderStatusProps) {
  const currentIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="w-full max-w-sm rounded-xl border border-green-100 bg-green-50 shadow-sm p-4 my-2">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🎉</span>
        <h3 className="font-semibold text-base text-green-800">
          下单成功！
        </h3>
      </div>

      <p className="text-xs text-gray-500 mb-1">订单号：{order.orderId}</p>
      <p className="text-sm text-gray-800 mb-3">
        {order.items.map((i) => i.productName).join("、")} - {order.items[0]?.shopName}
      </p>

      {/* Status progress */}
      <div className="flex items-center justify-between mb-3">
        {STATUS_STEPS.map((step, idx) => (
          <div key={step.key} className="flex flex-col items-center gap-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                idx <= currentIdx
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-400"
              }`}
            >
              {step.icon}
            </div>
            <span
              className={`text-[10px] ${
                idx <= currentIdx ? "text-green-700" : "text-gray-400"
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="text-xs text-gray-500 space-y-0.5 pt-2 border-t border-green-100">
        <p>
          支付金额：<span className="text-gray-800 font-medium">¥{order.totalAmount}</span>
        </p>
        {order.estimatedDelivery && (
          <p>
            预计送达：<span className="text-gray-800">{order.estimatedDelivery}</span>
          </p>
        )}
      </div>
    </div>
  );
}
