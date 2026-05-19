"use client";

import { ProductCard } from "./product-card";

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

interface ProductCarouselProps {
  products: DrinkProduct[];
  onSelect: (productId: string) => void;
}

export function ProductCarousel({ products, onSelect }: ProductCarouselProps) {
  return (
    <div className="w-full my-2">
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={onSelect}
          />
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-1 text-center">
        左右滑动查看更多 · 点击选择
      </p>
    </div>
  );
}
