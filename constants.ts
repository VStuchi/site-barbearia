import { Tenant, Service, Product, User, Appointment, FeedPost } from './types';

const DEFAULT_SCHEDULE = [
  { day: 'Segunda', isOpen: true, openTime: '09:00', closeTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
  { day: 'Terça', isOpen: true, openTime: '09:00', closeTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
  { day: 'Quarta', isOpen: true, openTime: '09:00', closeTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
  { day: 'Quinta', isOpen: true, openTime: '09:00', closeTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
  { day: 'Sexta', isOpen: true, openTime: '09:00', closeTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
  { day: 'Sábado', isOpen: true, openTime: '09:00', closeTime: '18:00', lunchStart: '13:00', lunchEnd: '14:00' },
  { day: 'Domingo', isOpen: false, openTime: '00:00', closeTime: '00:00', lunchStart: '', lunchEnd: '' },
];

export const MOCK_TENANTS: Tenant[] = [
  {
    id: 1,
    name: "Corte Bruto Barbearia",
    slug: "corte-bruto",
    logoUrl: "https://cdn-icons-png.flaticon.com/512/1152/1152912.png", // Transparent PNG example
    coverUrl: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop",
    themeColor: "indigo",
    plan: 'enterprise', // Updated to Enterprise as requested
    contactPhone: "(11) 99999-1000",
    openingHours: "Seg-Sex: 09h-20h | Sáb: 09h-18h",
    schedule: DEFAULT_SCHEDULE,
    tagline: "Estilo, tradição e os melhores produtos para o homem moderno.",
    ownerName: "Ricardo Silva",
    instagramUrl: "https://instagram.com/cortebruto",
    facebookUrl: "https://facebook.com/cortebruto",
    // Loyalty Program undefined initially to test the 'inactive' state flow
  },
  {
    id: 2,
    name: "Gentleman's Lounge",
    slug: "gentlemans-lounge",
    logoUrl: "https://cdn-icons-png.flaticon.com/512/12316/12316441.png",
    coverUrl: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=2070&auto=format&fit=crop",
    themeColor: "amber",
    plan: 'enterprise',
    contactPhone: "(11) 98888-2000",
    openingHours: "Ter-Dom: 10h-22h",
    schedule: DEFAULT_SCHEDULE,
    tagline: "Experience the art of grooming.",
    ownerName: "Augusto Montagne",
    instagramUrl: "https://instagram.com/gentlemanslounge",
    loyaltyProgram: {
        active: true,
        requiredPoints: 10,
        rewardDescription: "Corte de Cabelo Grátis"
    }
  }
];

export const MOCK_SERVICES: Service[] = [
  { id: 1, tenantId: 1, name: "Corte Clássico", description: "Corte tradicional com tesoura e máquina.", price: 45.00, durationMinutes: 45, imageUrl: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=300&h=300" },
  { id: 2, tenantId: 1, name: "Barba Terapia", description: "Barba completa com toalha quente e massagem.", price: 35.00, durationMinutes: 30, imageUrl: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=300&h=300" },
  { id: 3, tenantId: 1, name: "Combo Completo", description: "Corte + Barba + Sobrancelha.", price: 70.00, durationMinutes: 60, imageUrl: "https://images.unsplash.com/photo-1503951914205-b27cfca5630e?auto=format&fit=crop&q=80&w=300&h=300" },
  { id: 4, tenantId: 2, name: "Royal Cut", description: "Premium haircut with styling.", price: 80.00, durationMinutes: 60, imageUrl: "https://picsum.photos/id/103/400/300" },
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 1, tenantId: 1, name: "Pomada Modeladora Matte", description: "Fixação forte, efeito seco.", price: 45.00, stock: 20, imageUrl: "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=300&h=300" },
  { id: 2, tenantId: 1, name: "Óleo para Barba", description: "Hidratação e brilho.", price: 30.00, stock: 15, imageUrl: "https://images.unsplash.com/photo-1555443409-906d9539486c?auto=format&fit=crop&q=80&w=300&h=300" },
  { id: 3, tenantId: 2, name: "Shampoo Premium", description: "Deep cleansing for men.", price: 55.00, stock: 10, imageUrl: "https://picsum.photos/id/202/300/300" },
];

export const MOCK_USERS: User[] = [
  { id: 1, name: "Admin User", phone: "11999999999", role: 'owner', avatarUrl: "https://i.pravatar.cc/150?u=1", email: "admin@sharp.com", active: true },
  { id: 2, name: "João Cliente", phone: "11888888888", role: 'client', avatarUrl: "https://i.pravatar.cc/150?u=2", active: true, loyaltyPoints: 3 },
  { id: 3, name: "Carlos Barbeiro", phone: "11777777777", role: 'barber', avatarUrl: "https://i.pravatar.cc/150?u=3", email: "carlos@sharp.com", active: true },
  { id: 4, name: "Marcos Barbeiro", phone: "11666666666", role: 'barber', avatarUrl: "https://i.pravatar.cc/150?u=4", email: "marcos@sharp.com", active: false },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 1, tenantId: 1, userId: 2, serviceId: 1, barberId: 3, date: "2024-12-28", time: "14:00", status: 'confirmed', clientName: "João Cliente" },
  { id: 2, tenantId: 1, userId: 2, serviceId: 2, barberId: 3, date: "2024-12-28", time: "15:00", status: 'pending', clientName: "Maria Silva" },
];

export const MOCK_FEED: FeedPost[] = [
  { id: 1, tenantId: 1, content: "Sextou! Venha dar aquele trato no visual para o fim de semana. 🍻", imageUrl: "https://images.unsplash.com/photo-1593702295094-aea8c5c13586?auto=format&fit=crop&q=80&w=800", date: "2024-12-27", likes: 12, approved: true, authorId: 1 },
  { id: 2, tenantId: 1, content: "Novos produtos chegaram na loja! Confira nossa linha de óleos.", date: "2024-12-26", likes: 8, approved: true, authorId: 1 },
];