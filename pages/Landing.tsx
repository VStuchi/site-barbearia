import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Store, ChevronRight, Shield } from 'lucide-react';

export const Landing = () => {
  const { tenants, setTenant } = useApp();
  const navigate = useNavigate();

  const handleSelectTenant = (id: number) => {
    setTenant(id);
    navigate('/home');
  };

  const handleSuperAdminAccess = () => {
      // Clear tenant selection to ensure we go to generic login or specific superadmin logic in Login.tsx
      setTenant(0 as any); // Or pass a specific param if router supported it easily. 
      // Actually, Login page now handles !currentTenant gracefully.
      navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center"></div>
      
      <div className="relative z-10 max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">Sharp</h1>
          <p className="text-slate-400 text-lg">A plataforma completa para gestão de barbearias.</p>
          <p className="text-slate-500 mt-2 text-sm">Selecione uma barbearia para começar (Simulação Multi-Tenant)</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {tenants.map((tenant) => (
            <button
              key={tenant.id}
              onClick={() => handleSelectTenant(tenant.id)}
              className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 rounded-2xl p-8 transition-all duration-300 text-left flex items-center space-x-6 shadow-xl hover:shadow-2xl hover:-translate-y-1"
            >
              <img 
                src={tenant.logoUrl} 
                alt={tenant.name} 
                className="w-20 h-20 rounded-full object-cover border-2 border-slate-600 group-hover:border-blue-500 transition-colors"
              />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{tenant.name}</h3>
                <p className="text-slate-400 text-sm mb-3">Plano {tenant.plan.toUpperCase()}</p>
                <div className="flex items-center text-blue-500 text-sm font-medium">
                  <span>Acessar plataforma</span>
                  <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-16 text-center">
            <button 
                onClick={handleSuperAdminAccess}
                className="text-slate-600 hover:text-slate-400 text-sm flex items-center justify-center mx-auto transition-colors"
            >
                <Shield size={14} className="mr-2" />
                Acesso Superadmin
            </button>
        </div>
      </div>
    </div>
  );
};