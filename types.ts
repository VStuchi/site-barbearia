export type Role = 'superadmin' | 'owner' | 'manager' | 'barber' | 'client';

export interface DaySchedule {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  lunchStart?: string;
  lunchEnd?: string;
}

export interface LoyaltyConfig {
  active: boolean;
  requiredPoints: number;
  rewardDescription?: string; // Descrição textual opcional
  rewardServiceIds?: number[]; // IDs dos serviços que podem ser o prêmio
  rewardProductIds?: number[]; // IDs dos produtos que podem ser o prêmio
  eligibleServiceIds?: number[]; // IDs dos serviços que DÃO ponto (ex: apenas cortes)
}

export interface LoyaltyCoupon {
  code: string;
  tenantId: number;
  type: 'specific' | 'first_cut';
  targetUserId?: number;
  redeemed: boolean;
  status: 'created' | 'pending' | 'approved';
  redeemedBy?: number;
  points: number;
}

export interface Tenant {
  id: number;
  name: string;
  slug: string;
  logoUrl: string;
  coverUrl?: string;
  themeColor: string;
  plan: 'basic' | 'pro' | 'enterprise';
  contactPhone?: string;
  contactEmail?: string;
  openingHours?: string;
  schedule?: DaySchedule[];
  active?: boolean;

  ownerName?: string;
  tagline?: string;
  primaryColor?: string;
  secondaryColor?: string;
  
  instagramUrl?: string;
  facebookUrl?: string;
  websiteUrl?: string;

  loyaltyProgram?: LoyaltyConfig;
}

export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  role: Role;
  avatarUrl?: string;
  active?: boolean;
  loyaltyPoints?: number;
}

export interface Service {
  id: number;
  tenantId: number;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
}

export interface Product {
  id: number;
  tenantId: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

export interface Appointment {
  id: number;
  tenantId: number;
  userId: number;
  serviceId: number;
  barberId?: number;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'blocked';
  clientName: string;
  rating?: number;
  feedbackComment?: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
  product: Product;
}

export interface FeedPost {
  id: number;
  tenantId: number;
  content: string;
  imageUrl?: string;
  date: string;
  likes: number;
  authorId?: number;
  approved?: boolean;
}