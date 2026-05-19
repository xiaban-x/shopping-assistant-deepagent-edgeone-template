/**
 * Milk Tea Product Catalog
 * Contains shops, drink products, and customization options.
 */

export interface MilkTeaShop {
  id: string;
  name: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  logo: string; // gradient class for placeholder
}

export interface DrinkProduct {
  id: string;
  shopId: string;
  name: string;
  nameEn: string;
  category: 'milk_tea' | 'fruit_tea' | 'coffee' | 'special';
  basePrice: number;
  rating: number;
  salesCount: number;
  image: string; // gradient class for placeholder
  description: string;
  available: boolean;
  tags: string[];
}

export interface CustomizationOption {
  label: string;
  value: string;
}

export interface SizeOption {
  label: string;
  value: string;
  priceAdj: number;
}

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

export interface CustomizationOptions {
  sweetness: CustomizationOption[];
  ice: CustomizationOption[];
  size: SizeOption[];
  toppings: ToppingOption[];
}

// ─── Shops ───

export const SHOPS: MilkTeaShop[] = [
  {
    id: "shop-heytea",
    name: "喜茶 HEYTEA",
    rating: 4.8,
    deliveryTime: "15-25min",
    deliveryFee: 3,
    logo: "from-green-400 to-emerald-500",
  },
  {
    id: "shop-nayuki",
    name: "奈雪的茶",
    rating: 4.7,
    deliveryTime: "20-30min",
    deliveryFee: 4,
    logo: "from-pink-400 to-rose-500",
  },
  {
    id: "shop-yidian",
    name: "一点点",
    rating: 4.5,
    deliveryTime: "10-20min",
    deliveryFee: 2,
    logo: "from-amber-400 to-orange-500",
  },
  {
    id: "shop-coco",
    name: "CoCo都可",
    rating: 4.4,
    deliveryTime: "15-25min",
    deliveryFee: 2,
    logo: "from-yellow-400 to-amber-500",
  },
  {
    id: "shop-luckin",
    name: "瑞幸咖啡",
    rating: 4.6,
    deliveryTime: "10-15min",
    deliveryFee: 0,
    logo: "from-blue-400 to-indigo-500",
  },
];

// ─── Products ───

export const PRODUCTS: DrinkProduct[] = [
  // 喜茶
  {
    id: "ht-001",
    shopId: "shop-heytea",
    name: "多肉葡萄",
    nameEn: "Grape Boom",
    category: "fruit_tea",
    basePrice: 29,
    rating: 4.9,
    salesCount: 15820,
    image: "from-purple-400 to-violet-600",
    description: "新鲜葡萄手工捣碎，搭配清爽茶底和Q弹葡萄冻",
    available: true,
    tags: ["热销TOP1", "招牌"],
  },
  {
    id: "ht-002",
    shopId: "shop-heytea",
    name: "芝芝芒芒",
    nameEn: "Mango Cheese",
    category: "fruit_tea",
    basePrice: 32,
    rating: 4.8,
    salesCount: 12350,
    image: "from-yellow-300 to-orange-400",
    description: "新鲜芒果搭配醇厚芝士奶盖，香甜顺滑",
    available: true,
    tags: ["热销", "季节限定"],
  },
  {
    id: "ht-003",
    shopId: "shop-heytea",
    name: "烤黑糖波波牛乳",
    nameEn: "Brown Sugar Boba Milk",
    category: "milk_tea",
    basePrice: 25,
    rating: 4.7,
    salesCount: 9870,
    image: "from-amber-600 to-brown-700",
    description: "手炒黑糖珍珠配醇香牛乳，焦糖风味浓郁",
    available: true,
    tags: ["少糖推荐"],
  },
  // 奈雪的茶
  {
    id: "nx-001",
    shopId: "shop-nayuki",
    name: "霸气杨梅",
    nameEn: "Bayberry Supreme",
    category: "fruit_tea",
    basePrice: 28,
    rating: 4.8,
    salesCount: 11200,
    image: "from-red-400 to-rose-600",
    description: "当季新鲜杨梅搭配清新茉莉茶底",
    available: true,
    tags: ["热销", "季节限定"],
  },
  {
    id: "nx-002",
    shopId: "shop-nayuki",
    name: "杨枝甘露",
    nameEn: "Mango Pomelo Sago",
    category: "special",
    basePrice: 30,
    rating: 4.9,
    salesCount: 13500,
    image: "from-orange-300 to-yellow-400",
    description: "经典港式甜品灵感，芒果+西柚+西米完美融合",
    available: true,
    tags: ["热销TOP1", "招牌"],
  },
  {
    id: "nx-003",
    shopId: "shop-nayuki",
    name: "鲜奶茶拿铁",
    nameEn: "Fresh Milk Tea Latte",
    category: "milk_tea",
    basePrice: 22,
    rating: 4.5,
    salesCount: 8900,
    image: "from-amber-200 to-amber-400",
    description: "优质红茶搭配新鲜牛乳，经典奶茶升级版",
    available: true,
    tags: ["经典"],
  },
  // 一点点
  {
    id: "yd-001",
    shopId: "shop-yidian",
    name: "波霸奶茶",
    nameEn: "Boba Milk Tea",
    category: "milk_tea",
    basePrice: 14,
    rating: 4.6,
    salesCount: 25600,
    image: "from-amber-500 to-yellow-600",
    description: "经典台式珍珠奶茶，大颗粒波霸Q弹有嚼劲",
    available: true,
    tags: ["热销TOP1", "经典", "性价比"],
  },
  {
    id: "yd-002",
    shopId: "shop-yidian",
    name: "四季春茶",
    nameEn: "Four Seasons Spring Tea",
    category: "fruit_tea",
    basePrice: 10,
    rating: 4.3,
    salesCount: 18900,
    image: "from-green-300 to-emerald-400",
    description: "清新台湾四季春乌龙，回甘悠长",
    available: true,
    tags: ["经典", "性价比", "少糖推荐"],
  },
  {
    id: "yd-003",
    shopId: "shop-yidian",
    name: "阿华田奶茶",
    nameEn: "Ovaltine Milk Tea",
    category: "milk_tea",
    basePrice: 16,
    rating: 4.5,
    salesCount: 14200,
    image: "from-yellow-700 to-amber-800",
    description: "浓郁阿华田巧克力麦芽风味，童年回忆",
    available: true,
    tags: ["热销"],
  },
  // CoCo
  {
    id: "cc-001",
    shopId: "shop-coco",
    name: "珍珠奶茶",
    nameEn: "Pearl Milk Tea",
    category: "milk_tea",
    basePrice: 12,
    rating: 4.4,
    salesCount: 32100,
    image: "from-orange-400 to-amber-500",
    description: "CoCo经典珍珠奶茶，奶香十足",
    available: true,
    tags: ["热销TOP1", "经典", "性价比"],
  },
  {
    id: "cc-002",
    shopId: "shop-coco",
    name: "百香双响炮",
    nameEn: "Passion Fruit Double Shot",
    category: "fruit_tea",
    basePrice: 15,
    rating: 4.5,
    salesCount: 19800,
    image: "from-yellow-400 to-orange-500",
    description: "百香果搭配椰果和珍珠，双重口感",
    available: true,
    tags: ["热销", "新品"],
  },
  {
    id: "cc-003",
    shopId: "shop-coco",
    name: "鲜芋牛奶西米露",
    nameEn: "Taro Milk Sago",
    category: "special",
    basePrice: 18,
    rating: 4.6,
    salesCount: 11500,
    image: "from-purple-300 to-violet-400",
    description: "真材实料芋泥搭配牛奶和Q弹西米",
    available: true,
    tags: ["招牌"],
  },
  // 瑞幸
  {
    id: "lk-001",
    shopId: "shop-luckin",
    name: "生椰拿铁",
    nameEn: "Coconut Latte",
    category: "coffee",
    basePrice: 19,
    rating: 4.8,
    salesCount: 45000,
    image: "from-amber-100 to-amber-300",
    description: "现萃浓缩咖啡搭配生椰乳，清爽不腻",
    available: true,
    tags: ["热销TOP1", "招牌", "年度爆款"],
  },
  {
    id: "lk-002",
    shopId: "shop-luckin",
    name: "厚乳拿铁",
    nameEn: "Thick Milk Latte",
    category: "coffee",
    basePrice: 22,
    rating: 4.7,
    salesCount: 28000,
    image: "from-amber-200 to-yellow-400",
    description: "冰博克厚牛乳搭配浓缩咖啡，奶味醇厚",
    available: true,
    tags: ["热销", "招牌"],
  },
  {
    id: "lk-003",
    shopId: "shop-luckin",
    name: "轻轻茉莉",
    nameEn: "Jasmine Light",
    category: "fruit_tea",
    basePrice: 13,
    rating: 4.4,
    salesCount: 15000,
    image: "from-green-200 to-emerald-300",
    description: "茉莉花茶搭配清爽果味，低卡无负担",
    available: true,
    tags: ["新品", "少糖推荐"],
  },
  {
    id: "lk-004",
    shopId: "shop-luckin",
    name: "抹茶拿铁",
    nameEn: "Matcha Latte",
    category: "coffee",
    basePrice: 21,
    rating: 4.5,
    salesCount: 12000,
    image: "from-green-400 to-green-600",
    description: "日式抹茶搭配鲜牛乳，茶香馥郁",
    available: true,
    tags: ["经典"],
  },
];

// ─── Customization Options ───

export const CUSTOMIZATION_OPTIONS: CustomizationOptions = {
  sweetness: [
    { label: "全糖", value: "full" },
    { label: "七分糖", value: "70" },
    { label: "五分糖", value: "50" },
    { label: "三分糖", value: "30" },
    { label: "无糖", value: "none" },
  ],
  ice: [
    { label: "正常冰", value: "normal" },
    { label: "少冰", value: "less" },
    { label: "去冰", value: "no_ice" },
    { label: "温", value: "warm" },
    { label: "热饮", value: "hot" },
  ],
  size: [
    { label: "中杯", value: "medium", priceAdj: 0 },
    { label: "大杯", value: "large", priceAdj: 4 },
    { label: "超大杯", value: "extra_large", priceAdj: 7 },
  ],
  toppings: [
    { id: "tp-pearl", name: "珍珠", price: 3 },
    { id: "tp-coconut", name: "椰果", price: 3 },
    { id: "tp-taro", name: "芋圆", price: 4 },
    { id: "tp-pudding", name: "布丁", price: 4 },
    { id: "tp-jelly", name: "仙草冻", price: 3 },
    { id: "tp-cheese", name: "芝士奶盖", price: 6 },
    { id: "tp-redbean", name: "红豆", price: 3 },
    { id: "tp-aloe", name: "芦荟", price: 3 },
  ],
};

// ─── Default Addresses (Mock) ───

export interface Address {
  id: string;
  label: string;
  address: string;
  phone: string;
  isDefault: boolean;
}

export const DEFAULT_ADDRESSES: Address[] = [
  {
    id: "addr-001",
    label: "公司",
    address: "深圳市南山区科技园科苑路15号科技大厦8楼",
    phone: "138****6789",
    isDefault: true,
  },
  {
    id: "addr-002",
    label: "家",
    address: "深圳市福田区益田路6号江苏大厦A座1502",
    phone: "138****6789",
    isDefault: false,
  },
  {
    id: "addr-003",
    label: "学校",
    address: "深圳市南山区深南大道9966号威盛科技大厦",
    phone: "138****6789",
    isDefault: false,
  },
];

// ─── Category Chinese Mapping ───

const CATEGORY_ZH_MAP: Record<string, string> = {
  "奶茶": "milk_tea",
  "果茶": "fruit_tea",
  "水果茶": "fruit_tea",
  "水果": "fruit_tea",
  "咖啡": "coffee",
  "拿铁": "coffee",
  "特饮": "special",
  "甜品": "special",
};

// ─── Helper Functions ───

export function getShopById(shopId: string): MilkTeaShop | undefined {
  return SHOPS.find((s) => s.id === shopId);
}

export function getProductById(productId: string): DrinkProduct | undefined {
  return PRODUCTS.find((p) => p.id === productId);
}

export function getProductsByShop(shopId: string): DrinkProduct[] {
  return PRODUCTS.filter((p) => p.shopId === shopId && p.available);
}

export function searchProducts(query: string, category?: string): DrinkProduct[] {
  const lower = query.toLowerCase();

  // 解析中文分类关键词
  let matchCategory: string | undefined = category;
  if (!matchCategory) {
    for (const [zhKey, catValue] of Object.entries(CATEGORY_ZH_MAP)) {
      if (query.includes(zhKey)) {
        matchCategory = catValue;
        break;
      }
    }
  }

  let results: DrinkProduct[];

  if (matchCategory) {
    // 有明确分类，直接过滤
    results = PRODUCTS.filter((p) => p.available && p.category === matchCategory);
  } else {
    // 模糊匹配名称、描述、标签
    results = PRODUCTS.filter(
      (p) =>
        p.available &&
        (p.name.includes(query) ||
          p.nameEn.toLowerCase().includes(lower) ||
          p.description.includes(query) ||
          p.tags.some((t) => t.includes(query)))
    );
  }

  return results.sort((a, b) => b.salesCount - a.salesCount);
}

export function getPopularProducts(limit: number = 6): DrinkProduct[] {
  return [...PRODUCTS]
    .filter((p) => p.available)
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, limit);
}

export function calculatePrice(
  product: DrinkProduct,
  size: string,
  toppings: string[]
): number {
  const sizeOpt = CUSTOMIZATION_OPTIONS.size.find((s) => s.value === size);
  const sizeAdj = sizeOpt?.priceAdj || 0;
  const toppingsCost = toppings.reduce((sum, tId) => {
    const topping = CUSTOMIZATION_OPTIONS.toppings.find((t) => t.id === tId);
    return sum + (topping?.price || 0);
  }, 0);
  return product.basePrice + sizeAdj + toppingsCost;
}
