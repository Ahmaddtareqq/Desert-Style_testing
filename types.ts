
export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  details: string[];
  image: string;
  images?: string[]; // Array of product images
  category: string;
  sizes: string[];
  stock: number; // For inventory tracking
  color?: string;
  material?: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  author: string;
  rating: number;
  title: string;
  text: string;
  date: string;
  status?: 'approved' | 'pending' | 'hidden';
}

export interface CartItem {
  uniqueId: string; // composed of id + size
  product: Product;
  selectedSize: string;
  quantity: number;
}

export type UserRole = 'user' | 'admin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string; // In a real app, this would be hashed
  role: UserRole;
  joinedDate: string;
  status: 'active' | 'blocked';
  profileImage?: string;
  authProvider?: 'email' | 'google' | 'facebook';
  favorites: string[];
  loyaltyPoints?: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  quantity: number;
  price: number;
  image: string;
  size: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  date: string;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
  items: number;
  itemsList: OrderItem[];
}