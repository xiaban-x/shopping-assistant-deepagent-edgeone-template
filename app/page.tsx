"use client";

import { useState, useRef } from "react";
import { ChatPanel, ChatPanelHandle } from "./components/chat-panel";
import { ProductGrid } from "./components/product-grid";
import { CompareTable } from "./components/compare-table";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useI18n } from "@/lib/i18n";

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  category: string;
  specs: Record<string, string>;
  inStock: boolean;
}

export default function Home() {
  const { t } = useI18n();
  const [products, setProducts] = useState<Product[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const chatRef = useRef<ChatPanelHandle>(null);

  const handleProductsFound = (newProducts: Product[]) => {
    setProducts(newProducts);
    setShowCompare(false);
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, productId];
    });
  };

  const handleCompare = () => {
    if (compareIds.length >= 2) {
      setShowCompare(true);
    }
  };

  const handleOrder = (product: Product) => {
    const msg = t.orderMessage.replace('{name}', product.name).replace('{id}', product.id);
    chatRef.current?.sendMessage(msg);
  };

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <main className="flex h-screen">
      {/* Left: Chat Panel */}
      <div className="w-[60%] border-r border-gray-200 flex flex-col">
        <ChatPanel ref={chatRef} onProductsFound={handleProductsFound} />
      </div>

      {/* Right: Product Display */}
      <div className="w-[40%] flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
          <h2 className="text-lg font-semibold text-gray-800">{t.products}</h2>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            {compareIds.length >= 2 && (
              <button
                onClick={handleCompare}
                className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors"
              >
                {t.compare} ({compareIds.length})
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
          {showCompare && compareProducts.length >= 2 ? (
            <CompareTable
              products={compareProducts}
              onClose={() => setShowCompare(false)}
            />
          ) : products.length > 0 ? (
            <ProductGrid
              products={products}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onOrder={handleOrder}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-center px-8">
              <div>
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-lg font-medium">{t.searchHint}</p>
                <p className="text-sm mt-2">{t.searchSubHint}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
