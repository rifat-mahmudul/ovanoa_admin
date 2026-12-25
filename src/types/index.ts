export type UserRole = "admin" | "buyer" | "seller";
export type ActiveMode = "buyer" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ProductStatus = "pending" | "approved" | "rejected";

export interface SellerSummary {
  id: string;
  shopName: string;
  shopPhoto?: string | null;
  shopCoverPhoto?: string | null;
  discription?: string | null;
  sellerStatus?: SellerStatus | null;
  nationalId?: string[];
  tradeLicense?: string | null;
  shopInfo?: string | null;
  sellerId?: string;
  createdAt: string;
  updatedAt?: string;
  seller?: User;
  product?: Product[];
  _count?: { product: number };
}

export interface User {
  id: string;
  email: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  role: UserRole;
  activeMode?: ActiveMode;
  country?: string | null;
  address?: string | null;
  appartment?: string | null;
  city?: string | null;
  postcode?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  status?: boolean;
  isBlocked?: boolean;
  image?: string | null;
  phone?: string | null;
  isVerified?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  seller?: SellerSummary | null;
  _count?: { sellerConversations: number };
}

export interface Category {
  id: string;
  title: string;
  image?: string | null;
  createdAt: string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice?: number | null;
  unit?: string;
  brand?: string | null;
  colors?: string[];
  quantityKg?: number | null;
  minimalQuantity?: number | null;
  shortDescription?: string | null;
  description?: string | null;
  categoryId: string;
  category?: Category;
  sellerId: string;
  seller?: SellerSummary;
  thumbnail?: string | null;
  pictures: string[];
  videos?: string[];
  viewsCount?: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BannerData {
  id: string | null;
  topLeftBanners: string[];
  topMiddleUpBanners: string[];
  topMiddleDownBanners: string[];
  topRightBanners: string[];
  middleSectionBanners: string[];
  lowerSectionBanners: string[];
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  attachments: string[];
  isRead: boolean;
  createdAt: string;
  sender?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    image?: string | null;
  };
}

export interface Conversation {
  id: string;
  buyerId: string;
  sellerId: string;
  productId?: string | null;
  lastMessageAt: string;
  buyer: User;
  seller: User;
  product?: {
    id: string;
    title: string;
    thumbnail?: string | null;
    price: number;
  } | null;
  lastMessage?: ChatMessage | null;
  unreadCount: number;
}

export interface ContactSupportItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string | null;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
  data: T;
}
