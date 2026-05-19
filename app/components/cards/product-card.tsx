"use client";

interface DrinkProduct {
  id: string;
  name: string;
  nameEn: string;
  basePrice: number;
  rating: number;
  salesCount: number;
  image: string;
  tags: string[];
  shopId: string;
}

interface ProductCardProps {
  product: DrinkProduct;
  shopName?: string;
  onSelect: (productId: string) => void;
}

export function ProductCard({ product, shopName, onSelect }: ProductCardProps) {
  return (
    <div
      className="flex-shrink-0 w-44 rounded-xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
      onClick={() => onSelect(product.id)}
    >
      {/* Image placeholder */}
      <div
        className={`h-28 bg-gradient-to-br ${product.image} flex items-center justify-center`}
      >
        <span className="text-3xl">🧋</span>
      </div>
      {/* Content */}
      <div className="p-3">
        <h4 className="font-medium text-sm text-gray-900 truncate">
          {product.name}
        </h4>
        <p className="text-xs text-gray-400 truncate">{product.nameEn}</p>
        {shopName && (
          <p className="text-xs text-gray-500 mt-0.5">{shopName}</p>
        )}
        {/* Tags */}
        <div className="flex gap-1 mt-1.5 flex-wrap">
          {product.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-600"
            >
              {tag}
            </span>
          ))}
        </div>
        {/* Price and rating */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm font-semibold text-orange-500">
            ¥{product.basePrice}
          </span>
          <span className="text-xs text-gray-400">
            月售{product.salesCount > 10000
              ? `${(product.salesCount / 10000).toFixed(1)}w`
              : product.salesCount}
          </span>
        </div>
      </div>
    </div>
  );
}
