"use client";

interface OrderItem {
  productName: string;
  shopName: string;
  customization: {
    sweetness: string;
    ice: string;
    size: string;
    toppings: string[];
  };
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Order {
  orderId: string;
  items: OrderItem[];
  address: { label: string; address: string; phone: string };
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  estimatedDelivery?: string;
}

const SWEETNESS_MAP: Record<string, string> = {
  full: "全糖", "70": "七分糖", "50": "五分糖", "30": "三分糖", none: "无糖",
};
const ICE_MAP: Record<string, string> = {
  normal: "正常冰", less: "少冰", no_ice: "去冰", warm: "温", hot: "热饮",
};
const SIZE_MAP: Record<string, string> = {
  medium: "中杯", large: "大杯", extra_large: "超大杯",
};

interface OrderConfirmProps {
  order: Order;
  onConfirm: () => void;
}

export function OrderConfirm({ order, onConfirm }: OrderConfirmProps) {
  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-100 bg-white shadow-sm p-4 my-2">
      <h3 className="font-semibold text-base text-gray-900 mb-3">
        📋 确认订单
      </h3>

      {/* Items */}
      {order.items.map((item, idx) => (
        <div key={idx} className="mb-3 pb-3 border-b border-gray-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {item.productName}
              </p>
              <p className="text-xs text-gray-500">{item.shopName}</p>
              <p className="text-xs text-gray-400 mt-1">
                {SIZE_MAP[item.customization.size] || item.customization.size} ·{" "}
                {SWEETNESS_MAP[item.customization.sweetness] || item.customization.sweetness} ·{" "}
                {ICE_MAP[item.customization.ice] || item.customization.ice}
                {item.customization.toppings.length > 0 &&
                  ` · 加${item.customization.toppings.length}料`}
              </p>
            </div>
            <p className="text-sm font-medium text-gray-900">
              ¥{item.totalPrice}
            </p>
          </div>
        </div>
      ))}

      {/* Address */}
      <div className="mb-3 pb-3 border-b border-gray-50">
        <p className="text-xs text-gray-500">配送至</p>
        <p className="text-sm text-gray-800 mt-0.5">
          [{order.address.label}] {order.address.address}
        </p>
        <p className="text-xs text-gray-400">{order.address.phone}</p>
      </div>

      {/* Pricing */}
      <div className="space-y-1 mb-3">
        <div className="flex justify-between text-xs text-gray-500">
          <span>小计</span>
          <span>¥{order.subtotal}</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>配送费</span>
          <span>¥{order.deliveryFee}</span>
        </div>
        {order.estimatedDelivery && (
          <div className="flex justify-between text-xs text-gray-500">
            <span>预计送达</span>
            <span>{order.estimatedDelivery}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-semibold text-gray-900 pt-1">
          <span>合计</span>
          <span className="text-orange-500">¥{order.totalAmount}</span>
        </div>
      </div>

      {/* Confirm button */}
      <button
        onClick={onConfirm}
        className="w-full py-2.5 bg-orange-500 text-white rounded-full text-sm font-medium hover:bg-orange-600 transition-colors"
      >
        确认下单
      </button>
    </div>
  );
}
