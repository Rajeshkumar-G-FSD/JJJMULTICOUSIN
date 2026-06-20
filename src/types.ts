export interface FoodCategory {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string; // matches FoodCategory.name or slug
  isVeg: boolean;
  description: string;
  price: number;
  preparationTime: number; // in mins
  image: string;
  isAvailable: boolean;
  isPopular?: boolean;
  isSpecial?: boolean;
  rating?: number;
}

export interface Table {
  id: string; // "table_1", "table_2", etc.
  name: string; // "Table 1"
  status: 'available' | 'occupied' | 'reserved';
  currentBill?: number;
  customerName?: string;
  whatsappNumber?: string;
  persons?: number;
  notes?: string;
  timeStarted?: string; // ISO string
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  tableId?: string;
  tableName?: string;
  customerName?: string;
  whatsappNumber?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number; // value / percentage
  gst: number; // tax in ₹
  serviceCharge: number; // in ₹
  grandTotal: number;
  status: 'pending' | 'preparing' | 'served' | 'paid' | 'cancelled';
  paymentMethod?: 'cash' | 'upi' | 'card' | 'split';
  splitDetails?: string;
  createdAt: string; // ISO string
  waiterName?: string;
}

export interface Customer {
  id: string; // whatsappNumber is used as ID (normalized)
  name: string;
  whatsappNumber: string;
  visitCount: number;
  lifetimeSpend: number;
  favouriteItems: string[]; // names of items
  previousBills: { id: string; amount: number; date: string }[];
}

export interface Testimonial {
  id: string;
  name: string;
  rating: number;
  comment: string;
  avatar: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}
