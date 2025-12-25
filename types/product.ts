export interface IProduct {
  name: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  images: File[]; // Assuming imageFiles is an array of File objects
  inventory: {
    quantity: number;
    sku: string;
    lowStockThreshold?: number;
  };
  variants: {
    name: string;
    options?: string[];
    price: number;
    quantity: number;
    sku: string;
  }[];
  specifications?: {
    name: string;
    value: string;
  }[];
}

export type Product = {
  id: string;
  name: string;
  description: string;
  store: string;
  category: { name: string; id: string };
  price: number;
  compareAtPrice?: number;
  images: string[];
  tag: "latest" | "featured" | "regular" | "sale";
  inventory: {
    quantity: number;
    sku: string;
    lowStockThreshold: number;
  };
  discount?: {
    type?: "percentage" | "fixed";
    value?: number;
    active?: boolean;
    startDate?: string;
    endDate?: string;
  };
  variants: Array<{
    _id: string;
    name: string;
    options: string[];
    price: number;
    quantity: number;
    sku: string;
    discount: {
      type: "percentage" | "fixed";
      value: number;
      active: boolean;
    };
  }>;
  specifications: Array<{
    name: string;
    value: string;
  }>;
  status: "active" | "inactive" | "out_of_stock" | "deactivated";
  rating: number;
  totalRatings: number;
};
