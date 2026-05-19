"use client";

import { useState } from "react";

interface CustomizationOption {
  label: string;
  value: string;
}

interface SizeOption {
  label: string;
  value: string;
  priceAdj: number;
}

interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

interface CustomizationOptions {
  sweetness: CustomizationOption[];
  ice: CustomizationOption[];
  size: SizeOption[];
  toppings: ToppingOption[];
}

interface SpecSelectorProps {
  product: { id: string; name: string; basePrice: number };
  options: CustomizationOptions;
  onSubmit: (customization: {
    sweetness: string;
    ice: string;
    size: string;
    toppings: string[];
  }) => void;
}

export function SpecSelector({ product, options, onSubmit }: SpecSelectorProps) {
  const [sweetness, setSweetness] = useState(options.sweetness[2]?.value || "50");
  const [ice, setIce] = useState(options.ice[0]?.value || "normal");
  const [size, setSize] = useState(options.size[0]?.value || "medium");
  const [toppings, setToppings] = useState<string[]>([]);

  const sizeAdj = options.size.find((s) => s.value === size)?.priceAdj || 0;
  const toppingsCost = toppings.reduce((sum, tid) => {
    const t = options.toppings.find((tp) => tp.id === tid);
    return sum + (t?.price || 0);
  }, 0);
  const totalPrice = product.basePrice + sizeAdj + toppingsCost;

  const toggleTopping = (id: string) => {
    setToppings((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-100 bg-white shadow-sm p-4 my-2">
      <h3 className="font-semibold text-base text-gray-900 mb-3">
        🧋 {product.name} - 选择规格
      </h3>

      {/* Sweetness */}
      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-1.5">糖度</p>
        <div className="flex flex-wrap gap-2">
          {options.sweetness.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSweetness(opt.value)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                sweetness === opt.value
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ice */}
      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-1.5">温度</p>
        <div className="flex flex-wrap gap-2">
          {options.ice.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setIce(opt.value)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                ice === opt.value
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-1.5">杯型</p>
        <div className="flex flex-wrap gap-2">
          {options.size.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSize(opt.value)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                size === opt.value
                  ? "bg-green-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.label}
              {opt.priceAdj > 0 && ` +¥${opt.priceAdj}`}
            </button>
          ))}
        </div>
      </div>

      {/* Toppings */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-1.5">加料（可多选）</p>
        <div className="flex flex-wrap gap-2">
          {options.toppings.map((opt) => (
            <button
              key={opt.id}
              onClick={() => toggleTopping(opt.id)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                toppings.includes(opt.id)
                  ? "bg-purple-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.name} +¥{opt.price}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-lg font-bold text-orange-500">¥{totalPrice}</span>
        <button
          onClick={() => onSubmit({ sweetness, ice, size, toppings })}
          className="px-5 py-2 bg-orange-500 text-white rounded-full text-sm font-medium hover:bg-orange-600 transition-colors"
        >
          确认规格
        </button>
      </div>
    </div>
  );
}
