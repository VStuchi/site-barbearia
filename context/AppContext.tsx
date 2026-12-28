
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tenant, User, Service, Product, Appointment, CartItem, FeedPost, LoyaltyConfig, LoyaltyCoupon } from '../types';
import { MOCK_TENANTS, MOCK_SERVICES, MOCK_PRODUCTS, MOCK_USERS, MOCK_APPOINTMENTS, MOCK_FEED } from '../constants';
import { sendSmsNotification } from '../services/smsService';
import { CheckCircle, Activity } from 'lucide-react';

interface AppContextType {
  tenants: Tenant[];
  currentTenant: Tenant | null;
  setTenant: (id: number) => void;
  updateTenant: (data: Partial<Tenant>) => void;
  deleteTenant: (id: number) => void;
  
  currentUser: User | null;
  login: (phone: string, name?: string) => boolean;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  
  services: Service[];
  allServices: Service[];
  addService: (service: Omit<Service, 'id' | 'tenantId'>) => void;
  removeService: (id: number) => void;

  products: Product[];
  allProducts: Product[];
  addProduct: (product: Omit<Product, 'id' | 'tenantId'>) => void;
  removeProduct: (id: number) => void;

  appointments: Appointment[];
  barbers: User[];
  addBarber: (user: Omit<User, 'id' | 'role'>) => void;
  updateBarber: (id: number, data: Partial<User>) => void;
  removeBarber: (id: number) => void;
  users: User[];

  feed: FeedPost[];
  addFeedPost: (post: Omit<FeedPost, 'id' | 'tenantId' | 'likes' | 'date'>) => void;
  removeFeedPost: (id: number) => void;
  approveFeedPost: (id: number) => void;

  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartTotal: number;

  addAppointment: (appt: Omit<Appointment, 'id'>) => void;
  updateAppointmentStatus: (id: number, status: Appointment['status']) => void;
  editAppointment: (id: number, data: Partial<Appointment>) => void;
  sendManualReminder: (appointmentId: number) => Promise<void>;

  coupons: LoyaltyCoupon[];
  generateLoyaltyCoupon: (type: 'specific' | 'first_cut', targetUserId?: number) => string;
  redeemLoyaltyCoupon: (code: string) => { success: boolean, message: string };
  confirmLoyaltyRedemption: (code: string) => void;
  updateLoyaltySettings: (config: LoyaltyConfig) => void;

  notifications: { id: number, message: string, type: 'success' | 'info' | 'error' }[];
  addNotification: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const getInitial = <T,>(key: string, defaultVal: T): T => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : defaultVal;
    } catch {
        return defaultVal;
    }
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [tenants, setTenants] = useState<Tenant[]>(() => getInitial('tenants', MOCK_TENANTS));
  const [services, setServices] = useState<Service[]>(() => getInitial('services', MOCK_SERVICES));
  const [products, setProducts] = useState<Product[]>(() => getInitial('products', MOCK_PRODUCTS));
  const [appointments, setAppointments] = useState<Appointment[]>(() => getInitial('appointments', MOCK_APPOINTMENTS));
  const [users, setUsers] = useState<User[]>(() => getInitial('users', MOCK_USERS));
  const [feed, setFeed] = useState<FeedPost[]>(() => getInitial('feed', MOCK_FEED));
  const [coupons, setCoupons] = useState<LoyaltyCoupon[]>(() => getInitial('coupons', []));
  const [notifications, setNotifications] = useState<{ id: number, message: string, type: 'success' | 'info' | 'error' }[]>([]);

  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => localStorage.setItem('tenants', JSON.stringify(tenants)), [tenants]);
  useEffect(() => localStorage.setItem('services', JSON.stringify(services)), [services]);
  useEffect(() => localStorage.setItem('products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('appointments', JSON.stringify(appointments)), [appointments]);
  useEffect(() => localStorage.setItem('users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('feed', JSON.stringify(feed)), [feed]);
  useEffect(() => localStorage.setItem('coupons', JSON.stringify(coupons)), [coupons]);

  const addNotification = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
      const id = Date.now();
      setNotifications(prev => [...prev, { id, message, type }]);
      setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  const tenantServices = services.filter(s => s.tenantId === currentTenant?.id);
  const tenantProducts = products.filter(p => p.tenantId === currentTenant?.id);
  const tenantAppointments = appointments.filter(a => a.tenantId === currentTenant?.id);
  const tenantFeed = feed.filter(f => f.tenantId === currentTenant?.id);
  const barbers = users.filter(u => u.role === 'barber' || u.role === 'owner');

  const setTenant = (id: number) => {
    const t = tenants.find(t => t.id === id);
    if (t) {
      setCurrentTenant(t);
      setCart([]);
    }
  };

  const updateTenant = (data: Partial<Tenant>) => {
    if (data.id && currentTenant?.id !== data.id) {
        setTenants(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t));
        return;
    }
    if (!currentTenant) return;
    const updated = { ...currentTenant, ...data };
    setCurrentTenant(updated);
    setTenants(prev => prev.map(t => t.id === currentTenant.id ? updated : t));
  };

  const deleteTenant = (id: number) => {
      setTenants(prev => prev.filter(t => t.id !== id));
      if (currentTenant?.id === id) setCurrentTenant(null);
  };

  const login = (phone: string, name?: string) => {
    if (phone === '00000000') {
         const superAdmin: User = { 
            id: 999, 
            name: "Super Admin", 
            phone: '00000000', 
            role: 'superadmin',
            avatarUrl: 'https://ui-avatars.com/api/?name=Super+Admin&background=000&color=fff' 
        };
        setCurrentUser(superAdmin);
        return true;
    }
    const user = users.find(u => u.phone === phone);
    if (user) {
      setCurrentUser(user);
      return true;
    } else {
      const newUser: User = { 
        id: Date.now(), 
        name: name || "Novo Cliente", 
        phone, 
        role: 'client',
        avatarUrl: `https://ui-avatars.com/api/?name=${name || 'C'}&background=random`,
        loyaltyPoints: 0
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      return false;
    }
  };

  const logout = () => setCurrentUser(null);

  const updateUser = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
  };

  const addService = (service: Omit<Service, 'id' | 'tenantId'>) => {
    if (!currentTenant) return;
    const newService = { ...service, id: Date.now(), tenantId: currentTenant.id };
    setServices(prev => [...prev, newService]);
  };

  const removeService = (id: number) => setServices(prev => prev.filter(s => s.id !== id));

  const addProduct = (product: Omit<Product, 'id' | 'tenantId'>) => {
    if (!currentTenant) return;
    const newProduct = { ...product, id: Date.now(), tenantId: currentTenant.id };
    setProducts(prev => [...prev, newProduct]);
  };

  const removeProduct = (id: number) => setProducts(prev => prev.filter(p => p.id !== id));

  const addBarber = (userData: Omit<User, 'id' | 'role'>) => {
     const newBarber: User = {
         ...userData,
         id: Date.now(),
         role: 'barber',
         active: true,
         avatarUrl: userData.avatarUrl || `https://ui-avatars.com/api/?name=${userData.name}&background=random`
     };
     setUsers(prev => [...prev, newBarber]);
  };

  const updateBarber = (id: number, data: Partial<User>) => setUsers(prev => prev.map(u => u.id === id ? { ...u, ...data } : u));
  const removeBarber = (id: number) => setUsers(prev => prev.filter(u => u.id !== id));

  const addFeedPost = (post: Omit<FeedPost, 'id' | 'tenantId' | 'likes' | 'date'>) => {
      if (!currentTenant || !currentUser) return;
      const isManager = currentUser.role === 'owner' || currentUser.role === 'manager';
      const newPost: FeedPost = {
          ...post,
          id: Date.now(),
          tenantId: currentTenant.id,
          likes: 0,
          date: new Date().toISOString().split('T')[0],
          authorId: currentUser.id,
          approved: isManager
      };
      setFeed(prev => [newPost, ...prev]);
  };

  const removeFeedPost = (id: number) => setFeed(prev => prev.filter(p => p.id !== id));
  const approveFeedPost = (id: number) => setFeed(prev => prev.map(p => p.id === id ? { ...p, approved: true } : p));

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product.id, quantity: 1, product }];
    });
  };

  const removeFromCart = (productId: number) => setCart(prev => prev.filter(item => item.productId !== productId));
  const clearCart = () => setCart([]);
  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const addAppointment = (appt: Omit<Appointment, 'id'>) => {
    const newAppt = { ...appt, id: Date.now() };
    setAppointments(prev => [...prev, newAppt]);
    addNotification('Agendamento solicitado com sucesso!', 'success');
  };

  const updateAppointmentStatus = async (id: number, status: Appointment['status']) => {
    const appt = appointments.find(a => a.id === id);
    if (!appt || !currentTenant) return;

    if (status === 'confirmed') {
        sendSmsNotification(appt, currentTenant, 'confirmation');
        addNotification('SMS de confirmação enviado via Twilio.', 'info');
    } else if (status === 'cancelled') {
        sendSmsNotification(appt, currentTenant, 'cancellation');
        addNotification('Aviso de cancelamento enviado.', 'info');
    }

    // AWARD POINTS: Only on COMPLETED and if Service ID is in ELIGIBLE list
    if (status === 'completed' && appt.status !== 'completed' && currentTenant?.loyaltyProgram?.active) {
        const isEligible = (currentTenant.loyaltyProgram.eligibleServiceIds || []).includes(appt.serviceId);
        
        if (isEligible) {
            setUsers(prevUsers => prevUsers.map(u => u.id === appt.userId ? { ...u, loyaltyPoints: (u.loyaltyPoints || 0) + 1 } : u));
            if (currentUser?.id === appt.userId) {
                setCurrentUser(prev => prev ? { ...prev, loyaltyPoints: (prev.loyaltyPoints || 0) + 1 } : null);
            }
            addNotification('Ponto fidelidade concedido pelo corte!', 'success');
        } else {
            addNotification('Visita registrada (este serviço não soma pontos no programa).', 'info');
        }
    }

    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const editAppointment = (id: number, data: Partial<Appointment>) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));

  const sendManualReminder = async (appointmentId: number) => {
      const appt = appointments.find(a => a.id === appointmentId);
      if (!appt || !currentTenant) return;
      await sendSmsNotification(appt, currentTenant, 'reminder');
      addNotification('Lembrete enviado via SMS/Twilio!', 'success');
  };

  const generateLoyaltyCoupon = (type: 'specific' | 'first_cut', targetUserId?: number) => {
      if (!currentTenant) return '';
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const newCoupon: LoyaltyCoupon = { code, tenantId: currentTenant.id, type, targetUserId, redeemed: false, status: 'created', points: 1 };
      setCoupons(prev => [...prev, newCoupon]);
      return code;
  };

  const redeemLoyaltyCoupon = (code: string) => {
      if (!currentTenant || !currentUser) return { success: false, message: 'Erro de autenticação' };
      const coupon = coupons.find(c => c.code === code && c.tenantId === currentTenant.id);
      if (!coupon) return { success: false, message: 'Cupom inválido.' };
      if (coupon.redeemed || coupon.status === 'approved') return { success: false, message: 'Cupom já utilizado.' };
      if (coupon.status === 'pending') return { success: false, message: 'Este cupom já está aguardando aprovação.' };
      if (coupon.type === 'specific' && coupon.targetUserId !== currentUser.id) return { success: false, message: 'Este cupom não pertence a você.' };

      setCoupons(prev => prev.map(c => c.code === code ? { ...c, status: 'pending', redeemedBy: currentUser.id } : c));
      return { success: true, message: `Código registrado! Aguarde a confirmação.` };
  };

  const confirmLoyaltyRedemption = (code: string) => {
      const coupon = coupons.find(c => c.code === code);
      if (!coupon || !coupon.redeemedBy) return;
      setCoupons(prev => prev.map(c => c.code === code ? { ...c, status: 'approved', redeemed: true } : c));
      setUsers(prevUsers => prevUsers.map(u => u.id === coupon.redeemedBy ? { ...u, loyaltyPoints: (u.loyaltyPoints || 0) + coupon.points } : u));
      if (currentUser?.id === coupon.redeemedBy) updateUser({ loyaltyPoints: (currentUser.loyaltyPoints || 0) + coupon.points });
      addNotification('Resgate confirmado!', 'success');
  };

  const updateLoyaltySettings = (config: LoyaltyConfig) => {
      if (!currentTenant) return;
      const updatedTenant = { ...currentTenant, loyaltyProgram: config };
      updateTenant(updatedTenant);
  };

  return (
    <AppContext.Provider value={{
      tenants, currentTenant, setTenant, updateTenant, deleteTenant,
      currentUser, login, logout, updateUser,
      services: tenantServices, allServices: services, addService, removeService,
      products: tenantProducts, allProducts: products, addProduct, removeProduct,
      appointments: tenantAppointments, barbers, addBarber, updateBarber, removeBarber, users,
      feed: tenantFeed, addFeedPost, removeFeedPost, approveFeedPost,
      cart, addToCart, removeFromCart, clearCart, cartTotal,
      addAppointment, updateAppointmentStatus, editAppointment, sendManualReminder,
      coupons, generateLoyaltyCoupon, redeemLoyaltyCoupon, confirmLoyaltyRedemption, updateLoyaltySettings,
      notifications, addNotification
    }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
          {notifications.map(n => (
              <div key={n.id} className={`p-4 rounded-xl shadow-2xl border pointer-events-auto animate-slide-in flex items-center gap-3 min-w-[300px] ${
                  n.type === 'success' ? 'bg-green-600 border-green-500 text-white' : 
                  n.type === 'error' ? 'bg-red-600 border-red-500 text-white' : 
                  'bg-slate-900 border-slate-700 text-white'
              }`}>
                  {n.type === 'success' ? <CheckCircle size={20}/> : <Activity size={20}/>}
                  <span className="font-medium">{n.message}</span>
              </div>
          ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
