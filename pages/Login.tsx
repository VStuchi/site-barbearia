import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Phone, Lock, ArrowLeft, User as UserIcon, Mail } from 'lucide-react';

export const Login = () => {
  const { currentTenant, login, currentUser, barbers } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'register' | 'code' | 'barber_setup'>('phone');
  const [flow, setFlow] = useState<'default' | 'register' | 'barber_setup'>('default');

  // If already logged in, redirect based on role
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'superadmin') {
          navigate('/superadmin');
      } else if (currentUser.role === 'owner' || currentUser.role === 'manager') {
        navigate('/admin');
      } else if (currentUser.role === 'barber') {
        navigate('/admin/appointments'); // Barbers go to schedule
      } else {
        navigate('/dashboard');
      }
    }
  }, [currentUser, navigate]);

  // Allow login without tenant only for Superadmin checks (or handling redirect)
  const themeColor = currentTenant?.themeColor || 'slate';
  const logoUrl = currentTenant?.logoUrl || 'https://via.placeholder.com/150'; // Fallback
  const tenantName = currentTenant?.name || 'Acesso Administrativo';

  const onPhoneEnter = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Superadmin Check
      if (phone === '00000000') {
          login(phone);
          return; 
      }

      if (phone.length < 8) return;

      // 1. Check if it's a barber
      const barber = barbers.find(b => b.phone === phone);
      if (barber) {
          if (!barber.email) {
              setFlow('barber_setup');
              setStep('barber_setup');
              return;
          } else {
              // Existing complete barber
              login(phone);
              return;
          }
      }

      // 2. Check if it's a known user (client or admin)
      const exists = login(phone);
      if (!exists) {
          // New user, stay on page but show Register Name form
          setFlow('register');
          setStep('register');
      }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (name) {
          setStep('code');
      }
  };
  
  const handleBarberSetupSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (email) {
          setStep('code');
      }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === '1234') { 
      if (flow === 'barber_setup') {
          login(phone);
      } else if (flow === 'register') {
          login(phone, name);
      } else {
          login(phone);
      }
    } else {
      alert('Use code 1234 for test');
    }
  };

  const bgImage = currentTenant?.coverUrl 
    ? `url('${currentTenant.coverUrl}')` 
    : "url('https://images.unsplash.com/photo-1503951914205-b27cfca5630e?q=80&w=2074&auto=format&fit=crop')";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative font-sans">
      {/* Fixed Full Page Background matching Home */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat bg-fixed"
        style={{ backgroundImage: bgImage }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
      </div>

      <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden relative z-10 animate-scale-in border border-white/20">
        <div className={`bg-${themeColor}-900 p-8 text-center relative transition-colors duration-300`}>
          <button onClick={() => navigate(currentTenant ? '/home' : '/')} className="absolute left-4 top-4 text-white/70 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          {currentTenant && <img src={logoUrl} alt="Logo" className="w-24 h-24 mx-auto mb-4 object-contain drop-shadow-md" />}
          <h2 className="text-2xl font-bold text-white">Bem-vindo</h2>
          <p className="text-white/70">{tenantName}</p>
        </div>

        <div className="p-8">
          {step === 'phone' && (
            <form onSubmit={onPhoneEnter} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Número de Celular</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={20} />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
                    required
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">Enviaremos um código SMS para confirmar.</p>
              </div>
              <Button type="submit" className={`w-full bg-${themeColor}-900 hover:bg-${themeColor}-800`} size="lg">Continuar</Button>
              <div className="text-center pt-4 border-t space-y-2">
                 {currentTenant ? (
                   <>
                     <button type="button" onClick={() => { setPhone('11999999999'); }} className="text-xs text-blue-600 underline block w-full">
                       Login Admin (Demo)
                     </button>
                     <button type="button" onClick={() => { setPhone('11777777777'); }} className="text-xs text-blue-600 underline block w-full">
                       Login Barbeiro (Demo)
                     </button>
                     <button type="button" onClick={() => { setPhone('11888888888'); }} className="text-xs text-blue-600 underline block w-full">
                       Login Cliente (Demo)
                     </button>
                   </>
                 ) : (
                   <button type="button" onClick={() => { setPhone('00000000'); }} className="text-xs text-blue-600 underline block w-full">
                     Login Super Admin (00000000)
                   </button>
                 )}
              </div>
            </form>
          )}

          {step === 'register' && (
             <form onSubmit={handleRegisterSubmit} className="space-y-6 animate-fade-in">
                <div className="text-center mb-4">
                    <p className="text-sm text-slate-600">Olá! Parece que é sua primeira vez aqui (ou estamos confirmando seus dados).</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Como gostaria de ser chamado?</label>
                    <div className="relative">
                        <UserIcon className="absolute left-3 top-3 text-slate-400" size={20} />
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Seu Nome"
                            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                            required
                        />
                    </div>
                </div>
                <Button type="submit" className={`w-full bg-${themeColor}-900`} size="lg">Continuar</Button>
                <button type="button" onClick={() => { setStep('phone'); login(phone); /* Logout implicitly by overwrite or logic? */ }} className="w-full text-slate-500 text-sm mt-2 hover:underline">Voltar</button>
             </form>
          )}

          {step === 'barber_setup' && (
              <form onSubmit={handleBarberSetupSubmit} className="space-y-6 animate-fade-in">
                  <div className="text-center mb-4">
                      <h3 className="font-bold text-lg text-slate-900">Finalizar Cadastro</h3>
                      <p className="text-sm text-slate-600">Detectamos seu número na equipe. Confirme seu email para acesso.</p>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Email Profissional</label>
                      <div className="relative">
                          <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
                          <input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="seu@email.com"
                              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                              required
                          />
                      </div>
                  </div>
                  <Button type="submit" className={`w-full bg-${themeColor}-900`} size="lg">Receber Código</Button>
              </form>
          )}

          {step === 'code' && (
            <form onSubmit={handleVerify} className="space-y-6 animate-fade-in">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Código de Verificação</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="1234"
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all tracking-widest text-lg"
                    required
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">Use <strong>1234</strong> para testar.</p>
              </div>
              <Button type="submit" className={`w-full bg-${themeColor}-900`} size="lg">Entrar</Button>
              <button 
                type="button" 
                onClick={() => setStep('phone')}
                className="w-full text-slate-600 text-sm hover:underline"
              >
                Voltar e alterar número
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};