export type User = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'STAFF';
  avatar?: string;
  createdAt: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RefreshTokenResponse = {
  accessToken: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  published: boolean;
  categoryId: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductCreateRequest = {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  categoryId: number;
};

export type ProductUpdateRequest = Partial<ProductCreateRequest>;

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Order = {
  id: number;
  userId: number;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  shippingAddress: string;
  paymentMethod: string;
};

export type OrderItem = {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  imageUrl: string;
};

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type OrderStatusTransition = {
  toStatus: OrderStatus;
};

export type StatsOverview = {
  revenueToday: number;
  ordersToday: number;
  lowStockCount: number;
};

export type Settings = {
  shopName: string;
  logoUrl: string;
  timezone: string;
};

export type PaginatedResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
};

export type ApiError = {
  message: string;
  status: number;
};

export type UploadResponse = {
  url: string;
};

export type PublishRequest = {
  published: boolean;
}; 