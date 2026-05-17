"use client";

import { Product } from "../page";
import { useI18n } from "@/lib/i18n";

interface CompareTableProps {
  products: Product[];
  onClose: () => void;
}

export function CompareTable({ products, onClose }: CompareTableProps) {
  const { t } = useI18n();

  // Collect all spec keys
  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specs)))
  );

  // Find best price
  const bestPrice = Math.min(...products.map((p) => p.price));
  // Find best rating
  const bestRating = Math.max(...products.map((p) => p.rating));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">{t.productComparison}</h3>
        <button
          onClick={onClose}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ✕ {t.close}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left p-2 text-gray-500 font-medium">{t.feature}</th>
              {products.map((p) => (
                <th key={p.id} className="text-left p-2 font-semibold text-gray-800">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="p-2 text-gray-500">{t.price}</td>
              {products.map((p) => (
                <td
                  key={p.id}
                  className={`p-2 font-semibold ${p.price === bestPrice ? "text-emerald-600" : "text-gray-800"}`}
                >
                  ${p.price.toFixed(2)}
                  {p.price === bestPrice && (
                    <span className="ml-1 text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                      {t.best}
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100">
              <td className="p-2 text-gray-500">{t.rating}</td>
              {products.map((p) => (
                <td
                  key={p.id}
                  className={`p-2 ${p.rating === bestRating ? "text-yellow-600 font-semibold" : "text-gray-800"}`}
                >
                  {p.rating.toFixed(1)} / 5.0
                  {p.rating === bestRating && (
                    <span className="ml-1 text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                      {t.best}
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100">
              <td className="p-2 text-gray-500">{t.category}</td>
              {products.map((p) => (
                <td key={p.id} className="p-2 text-gray-800 capitalize">
                  {p.category}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100">
              <td className="p-2 text-gray-500">{t.inStock}</td>
              {products.map((p) => (
                <td key={p.id} className="p-2">
                  <span className={p.inStock ? "text-green-600" : "text-red-500"}>
                    {p.inStock ? t.yes : t.no}
                  </span>
                </td>
              ))}
            </tr>
            {allSpecKeys.map((key) => (
              <tr key={key} className="border-b border-gray-100">
                <td className="p-2 text-gray-500 capitalize">{key}</td>
                {products.map((p) => (
                  <td key={p.id} className="p-2 text-gray-800">
                    {p.specs[key] || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
