"use client";

import { Product } from "../page";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";

interface ProductCardProps {
  product: Product;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  onOrder: (product: Product) => void;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  headphones: "from-purple-400 to-pink-400",
  phones: "from-blue-400 to-cyan-400",
  laptops: "from-emerald-400 to-teal-400",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`text-sm ${star <= Math.round(rating) ? "text-yellow-400" : "text-gray-300"}`}
        >
          ●
        </span>
      ))}
      <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

export function ProductCard({ product, isComparing, onToggleCompare, onOrder }: ProductCardProps) {
  const { t } = useI18n();
  const gradient = CATEGORY_GRADIENTS[product.category] || "from-gray-400 to-gray-500";

  return (
    <article className="rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Image placeholder */}
      <div className={`h-32 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        <span className="text-white text-2xl font-bold opacity-80">
          {product.category === "headphones" ? "🎧" : product.category === "phones" ? "📱" : "💻"}
        </span>
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm text-gray-800 line-clamp-2">{product.name}</h3>
          <Badge className="shrink-0">{product.category}</Badge>
        </div>

        <p className="text-lg font-bold text-emerald-600 mb-1">${product.price.toFixed(2)}</p>

        <StarRating rating={product.rating} />

        <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
          <span className={product.inStock ? "text-green-600" : "text-red-500"}>
            {product.inStock ? `● ${t.inStock}` : `● ${t.outOfStock}`}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={isComparing}
              onChange={() => onToggleCompare(product.id)}
              className="rounded border-gray-300"
            />
            {t.compare}
          </label>
          <button
            onClick={() => onOrder(product)}
            disabled={!product.inStock}
            className="ml-auto text-xs px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t.order}
          </button>
        </div>
      </div>
    </article>
  );
}
