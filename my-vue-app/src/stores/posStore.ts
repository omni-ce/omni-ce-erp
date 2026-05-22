import { ref } from "vue";
import { defineStore } from "pinia";

export type OrderStatus = "all" | "wait_list" | "process" | "finish" | "cancel";
export type PaymentMethod = "cash" | "card" | "scan";

export interface OrderCard {
  id: string;
  table: string;
  items: number;
  time: string;
  status: OrderStatus;
}

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  emoji: string;
  sku?: string;
  color_name?: string;
  memory_name?: string;
}

export interface CatalogProductItem {
  id: number;
  sku: string;
  color_hex: string;
  color_name: string;
  memory_name: string;
  price: number;
  qty: number;
}

export interface CatalogRow {
  id: number;
  varian_name: string;
  brand_name: string;
  brand_logo: string;
  type_name: string;
  category_name: string;
  items: CatalogProductItem[];
}

export interface CatalogCategory {
  id: number;
  key: string;
  name: string;
  icon: string;
}

export interface CatalogType {
  id: number;
  key: string;
  name: string;
}

export interface CatalogBrand {
  id: number;
  key: string;
  name: string;
  logo: string;
}

export interface CartItem {
  menuItem: MenuItem;
  qty: number;
}

export const usePosStore = defineStore("pos", () => {
  const cart = ref<CartItem[]>([]);
  const paymentMethod = ref<PaymentMethod>("card");
  const isPanelOpen = ref<boolean>(false);
  const activeOrderType = ref<OrderStatus>("all");
  const activeCategoryId = ref<number>(0);
  const activeTypeId = ref<number>(0);
  const activeBrandId = ref<number>(0);

  const categories = ref<CatalogCategory[]>([]);
  const types = ref<CatalogType[]>([]);
  const brands = ref<CatalogBrand[]>([]);
  const catalogItems = ref<CatalogRow[]>([]);

  const setPanelOpen = (open: boolean) => {
    isPanelOpen.value = open;
  };

  const setPaymentMethod = (method: PaymentMethod) => {
    paymentMethod.value = method;
  };

  const setActiveOrderType = (type: OrderStatus) => {
    activeOrderType.value = type;
  };

  const setActiveCategoryId = (id: number) => {
    activeCategoryId.value = id;
    activeTypeId.value = 0;
    activeBrandId.value = 0;
  };

  const setActiveTypeId = (id: number) => {
    activeTypeId.value = id;
    activeBrandId.value = 0;
  };

  const setActiveBrandId = (id: number) => {
    activeBrandId.value = id;
  };

  const setCatalogData = (data: {
    categories: CatalogCategory[];
    types: CatalogType[];
    brands: CatalogBrand[];
    rows: CatalogRow[];
  }) => {
    categories.value = data.categories;
    types.value = data.types;
    brands.value = data.brands;
    catalogItems.value = data.rows;
  };

  const addToCart = (menuItem: MenuItem) => {
    const existing = cart.value.find((c) => c.menuItem.id === menuItem.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.value.push({ menuItem, qty: 1 });
    }
    isPanelOpen.value = true;
  };

  const removeFromCart = (itemId: number) => {
    const existing = cart.value.find((c) => c.menuItem.id === itemId);
    if (!existing) return;

    if (existing.qty <= 1) {
      cart.value = cart.value.filter((c) => c.menuItem.id !== itemId);
    } else {
      existing.qty -= 1;
    }

    if (cart.value.length === 0) {
      isPanelOpen.value = false;
    }
  };

  const clearCart = () => {
    cart.value = [];
    isPanelOpen.value = false;
  };

  return {
    cart,
    paymentMethod,
    isPanelOpen,
    activeOrderType,
    activeCategoryId,
    activeTypeId,
    activeBrandId,
    categories,
    types,
    brands,
    catalogItems,
    setPanelOpen,
    setPaymentMethod,
    setActiveOrderType,
    setActiveCategoryId,
    setActiveTypeId,
    setActiveBrandId,
    setCatalogData,
    addToCart,
    removeFromCart,
    clearCart,
  };
});
