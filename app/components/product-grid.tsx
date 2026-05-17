import { Product } from "../page";
import { ProductCard } from "./product-card";

interface ProductGridProps {
  products: Product[];
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOrder: (product: Product) => void;
}

export function ProductGrid({ products, compareIds, onToggleCompare, onOrder }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isComparing={compareIds.includes(product.id)}
          onToggleCompare={onToggleCompare}
          onOrder={onOrder}
        />
      ))}
    </div>
  );
}
