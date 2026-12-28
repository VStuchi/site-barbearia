import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Menu, Scissors, Calendar, ShoppingBag, User, LogOut, LayoutDashboard, Settings, Home, Edit2, X, Save, Users, Rss, Award } from 'lucide-react';
import { Button } from './Button';
import { ImageUpload } from './ImageUpload';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { currentTenant, currentUser, logout, updateUser } = useApp();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  // Profile State
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');

  if (!currentTenant) return <>{children}</>;

  const isAdmin = currentUser?.role === 'owner' || currentUser?.role === 'manager';
  const isBarber = currentUser?.role === 'barber';
  
  // Enterprise Check
  const isEnterprise = currentTenant.plan === 'enterprise';

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
    const isActive = location.pathname === to;
    const theme = currentTenant.themeColor || 'slate';
    return (
      <Link
        to={to}
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
          isActive 
            ? `bg-${theme}-900 text-white` 
            : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        <Icon size={20} />
        <span>{label}</span>
      </Link>
    );
  };

  const openProfileModal = () => {
      setProfileName(currentUser?.name || '');
      setProfilePhone(currentUser?.phone || '');
      setProfileEmail(currentUser?.email || '');
      setProfileAvatar(currentUser?.avatarUrl || '');
      setIsProfileModalOpen(true);
  }

  const handleProfileUpdate = () => {
      updateUser({ 
          name: profileName,
          phone: profilePhone,
          email: profileEmail,
          avatarUrl: profileAvatar
      });
      setIsProfileModalOpen(false);
  }

  const theme = currentTenant.themeColor || 'slate';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2">
           <img src={currentTenant.logoUrl} alt="Logo" className="w-8 h-8 object-contain" />
           <span className="font-bold text-slate-900">{currentTenant.name}</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:h-screen sticky top-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b flex items-center space-x-3">
          <img src={currentTenant.logoUrl} alt="Logo" className="w-10 h-10 object-contain" />
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">{currentTenant.name}</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider">
                {isAdmin ? 'Admin Portal' : isBarber ? 'Área do Barbeiro' : 'Cliente'}
            </p>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {isAdmin ? (
            <>
              <NavItem to="/admin" icon={LayoutDashboard} label="Dashboard" />
              <NavItem to="/admin/appointments" icon={Calendar} label="Agenda" />
              <NavItem to="/admin/services" icon={Scissors} label="Serviços" />
              <NavItem to="/admin/products" icon={ShoppingBag} label="Produtos" />
              <NavItem to="/admin/staff" icon={Users} label="Equipe" />
              <NavItem to="/admin/feed" icon={Rss} label="Feed" />
              {isEnterprise && (
                  <NavItem to="/admin/loyalty" icon={Award} label="Fidelidade" />
              )}
              <NavItem to="/admin/settings" icon={Settings} label="Configurações" />
              <div className="pt-4 mt-4 border-t border-slate-100">
                <NavItem to="/home" icon={Home} label="Ver Site" />
              </div>
            </>
          ) : isBarber ? (
             <>
               <NavItem to="/admin/appointments" icon={Calendar} label="Minha Agenda" />
               <NavItem to="/admin/feed" icon={Rss} label="Feed" />
               <div className="pt-4 mt-4 border-t border-slate-100">
                <NavItem to="/home" icon={Home} label="Ver Site" />
               </div>
             </>
          ) : (
            <>
              <NavItem to="/dashboard" icon={Calendar} label="Meus Agendamentos" />
              <NavItem to="/book" icon={Scissors} label="Novo Agendamento" />
              <NavItem to="/shop" icon={ShoppingBag} label="Loja & Produtos" />
              <div className="pt-4 mt-4 border-t border-slate-100">
                <NavItem to="/home" icon={Home} label="Voltar ao Site" />
              </div>
            </>
          )}
        </nav>

        <div className="p-4 border-t bg-slate-50">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center space-x-3 overflow-hidden">
                <img src={currentUser?.avatarUrl || `https://ui-avatars.com/api/?name=${currentUser?.name}`} className="w-10 h-10 rounded-full bg-slate-200 object-cover flex-shrink-0" />
                <div className="overflow-hidden">
                    <p className="text-base font-extrabold text-slate-900 truncate">{currentUser?.name || 'Visitante'}</p>
                    <p className="text-xs text-slate-600 font-medium truncate">{currentUser?.phone}</p>
                </div>
            </div>
            <button onClick={openProfileModal} className="p-2 hover:bg-slate-200 rounded-full text-slate-600 transition-colors" title="Editar Perfil">
                <Edit2 size={18} />
            </button>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-white text-slate-700 transition-colors"
          >
            <LogOut size={16} />
            <span>Sair</span>
          </button>
          
          <div className="mt-4 text-center">
             <Link to="/" className="text-xs text-blue-600 hover:underline">Trocar Barbearia</Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:p-8 p-4">
        {children}
      </main>

      {/* Profile Modal */}
      {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-scale-in">
                  <div className={`bg-${theme}-900 p-4 flex justify-between items-center text-white`}>
                      <h3 className="font-bold">Editar Perfil</h3>
                      <button onClick={() => setIsProfileModalOpen(false)}><X size={20} /></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div className="flex justify-center mb-4">
                          <div className="relative">
                            <img src={profileAvatar || `https://ui-avatars.com/api/?name=${profileName}`} className="w-24 h-24 rounded-full object-cover border-2 border-slate-100" />
                            <div className="absolute bottom-0 right-0">
                                <ImageUpload value="" onChange={(val) => setProfileAvatar(val)} label="" className="w-8 h-8 overflow-hidden rounded-full opacity-0 absolute inset-0 cursor-pointer" />
                                <div className={`bg-${theme}-900 p-1.5 rounded-full text-white pointer-events-none`}>
                                    <Edit2 size={12} />
                                </div>
                            </div>
                          </div>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                          <input 
                              value={profileName} 
                              onChange={e => setProfileName(e.target.value)} 
                              className="w-full border p-2 rounded-lg"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                          <input 
                              value={profilePhone} 
                              onChange={e => setProfilePhone(e.target.value)} 
                              className="w-full border p-2 rounded-lg"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Email (Opcional)</label>
                          <input 
                              value={profileEmail} 
                              onChange={e => setProfileEmail(e.target.value)} 
                              className="w-full border p-2 rounded-lg"
                          />
                      </div>
                      <div className="flex justify-end pt-2">
                          <Button onClick={handleProfileUpdate} className={`bg-${theme}-900`}>
                              <Save size={16} className="mr-2" />
                              Salvar
                          </Button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};