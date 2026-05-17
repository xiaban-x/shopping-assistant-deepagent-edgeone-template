'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type Locale = 'zh' | 'en';

export const translations = {
  zh: {
    title: '购物助手',
    description: '告诉我你想买什么',
    send: '发送',
    compare: '商品对比',
    order: '下单',
    orderMessage: '帮我下单 1 件 {name}（商品ID: {id}）',
    products: '商品',
    welcome: '欢迎！今天我能帮您买些什么？',
    welcomeHint: '试试下面的建议开始吧。',
    searchHint: '搜索商品查看结果',
    searchSubHint: '试试问问耳机、笔记本或手机',
    searching: '🔍 搜索商品中...',
    comparing: '📊 对比商品中...',
    checkingInventory: '📦 检查库存中...',
    placingOrder: '🛒 下单中...',
    stop: '停止',
    placeholder: '询问关于商品的问题...',
    suggestion1: '降噪耳机推荐',
    suggestion2: '1500美元以内最好的笔记本',
    suggestion3: 'iPhone 和三星对比',
    productComparison: '商品对比',
    close: '关闭',
    feature: '特征',
    price: '价格',
    rating: '评分',
    category: '分类',
    inStock: '有库存',
    outOfStock: '无库存',
    yes: '是 ✓',
    no: '否 ✗',
    best: '最佳',
  },
  en: {
    title: 'Shopping Assistant',
    description: 'Tell me what you want to buy',
    send: 'Send',
    compare: 'Compare',
    order: 'Order',
    orderMessage: 'Please help me order 1x {name} (product ID: {id})',
    products: 'Products',
    welcome: 'Welcome! How can I help you shop today?',
    welcomeHint: 'Try one of the suggestions below to get started.',
    searchHint: 'Search for products to see results here',
    searchSubHint: 'Try asking about headphones, laptops, or phones',
    searching: '🔍 Searching products...',
    comparing: '📊 Comparing products...',
    checkingInventory: '📦 Checking inventory...',
    placingOrder: '🛒 Placing order...',
    stop: 'Stop',
    placeholder: 'Ask about products...',
    suggestion1: 'Noise-cancelling headphones',
    suggestion2: 'Best laptop under $1500',
    suggestion3: 'Compare iPhone vs Samsung',
    productComparison: 'Product Comparison',
    close: 'Close',
    feature: 'Feature',
    price: 'Price',
    rating: 'Rating',
    category: 'Category',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    yes: 'Yes ✓',
    no: 'No ✗',
    best: 'Best',
  },
};

interface I18nContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: typeof translations.zh;
}

const I18nContext = createContext<I18nContextType>({
  locale: 'zh',
  setLocale: () => {},
  t: translations.zh,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('zh');
  const t = translations[locale];
  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
