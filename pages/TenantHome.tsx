import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Clock, ShoppingBag, Calendar, ArrowRight, Star, MapPin, Phone, Mail, LayoutDashboard } from 'lucide-react';

export const TenantHome = () => {
  const { currentTenant, services, products, currentUser } = useApp();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!currentTenant) {
      navigate('/');
    }
  }, [currentTenant, navigate]);

  if (!currentTenant) return null;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDashboardClick = () => {
    if (!currentUser) {
        navigate('/login');
        return;
    }
    
    if (currentUser.role === 'owner' || currentUser.role === 'manager') {
        navigate('/admin');
    } else if (currentUser.role === 'barber') {
        navigate('/admin/appointments');
    } else {
        navigate('/dashboard');
    }
  };

  const bgImage = currentTenant.coverUrl 
    ? `url('${currentTenant.coverUrl}')` 
    : "url('https://images.unsplash.com/photo-1503951914205-b27cfca5630e?q=80&w=2074&auto=format&fit=crop')";

  const theme = currentTenant.themeColor || 'slate';
  const tagline = currentTenant.tagline || "Estilo, tradição e os melhores produtos para o homem moderno.";
  
  // Custom Styles helper
  const primaryButtonStyle = currentTenant.primaryColor ? { backgroundColor: currentTenant.primaryColor, borderColor: currentTenant.primaryColor } : {};
  const secondaryColorStyle = currentTenant.secondaryColor ? { color: currentTenant.secondaryColor } : {};

  return (
    <div className="min-h-screen font-sans relative">
      {/* Fixed Full Page Background */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat bg-fixed"
        style={{ backgroundImage: bgImage }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 min-h-screen flex flex-col">
          
          {/* Navigation Header */}
          <nav className="fixed top-0 left-0 right-0 z-50 bg-black/30 backdrop-blur-md border-b border-white/10 text-white shadow-lg">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                    <span className="font-bold text-lg hidden sm:block tracking-wide">{currentTenant.name}</span>
                </div>
                <div className="flex items-center space-x-6 text-sm font-medium">
                    <button onClick={() => scrollToSection('services')} className="hover:text-blue-300 transition-colors drop-shadow-md">Serviços</button>
                    <button onClick={() => scrollToSection('products')} className="hover:text-blue-300 transition-colors drop-shadow-md">Produtos</button>
                    <button onClick={() => scrollToSection('info')} className="hover:text-blue-300 transition-colors drop-shadow-md">Info</button>
                    
                    {currentUser ? (
                         <Button size="sm" onClick={handleDashboardClick} className="bg-white text-slate-900 hover:bg-blue-50">
                            <LayoutDashboard size={16} className="mr-2" />
                            Dashboard
                         </Button>
                    ) : (
                        <Button size="sm" onClick={() => navigate('/login')} className="bg-white text-slate-900 hover:bg-blue-50">
                            Entrar
                        </Button>
                    )}
                </div>
            </div>
          </nav>

          {/* Hero / Header Section */}
          <header className="flex-shrink-0 pt-32 pb-20 text-white">
            <div className="container mx-auto px-4 flex flex-col items-center text-center">
              {/* Free Format Logo */}
              <img 
                src={currentTenant.logoUrl} 
                alt={currentTenant.name} 
                className="w-48 h-48 object-contain mb-6 drop-shadow-2xl filter hover:scale-105 transition-transform duration-500"
              />
              <h1 className="text-5xl md:text-6xl font-bold mb-4 tracking-tight drop-shadow-lg text-white">{currentTenant.name}</h1>
              <p className="text-slate-100 text-xl max-w-2xl drop-shadow-md font-light">
                {tagline}
              </p>
              <div className="mt-10 flex gap-4">
                <Button 
                    onClick={() => navigate(currentUser ? '/book' : '/login')} 
                    size="lg" 
                    className="shadow-2xl bg-white text-slate-900 hover:bg-blue-50 hover:scale-105 transition-all font-bold"
                    style={primaryButtonStyle.backgroundColor ? { backgroundColor: 'white', color: currentTenant.primaryColor } : {}}
                >
                  <Calendar className="mr-2" size={20} />
                  Agendar Horário
                </Button>
                <Button 
                    onClick={() => scrollToSection('products')} 
                    size="lg" 
                    className="shadow-2xl bg-white text-slate-900 hover:bg-blue-50 hover:scale-105 transition-all font-bold"
                    style={primaryButtonStyle.backgroundColor ? { backgroundColor: 'white', color: currentTenant.primaryColor } : {}}
                >
                  <ShoppingBag className="mr-2" size={20} />
                  Comprar Produtos
                </Button>
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-12 space-y-24 flex-grow">
            
            {/* Services Section */}
            <section id="services" className="scroll-mt-24">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-white drop-shadow-lg">Nossos Serviços</h2>
                <p className="text-slate-200 mt-2 text-lg drop-shadow-md">Cortes e tratamentos especializados</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map(service => (
                  <div key={service.id} className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 overflow-hidden hover:transform hover:-translate-y-2 transition-all duration-300 group">
                    <div className="h-48 overflow-hidden">
                       <img src={service.imageUrl} alt={service.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className={`font-bold text-slate-900 text-lg`}>{service.name}</h3>
                        <span className={`font-bold text-${theme}-600 bg-${theme}-50 px-2 py-1 rounded-lg`} style={{...secondaryColorStyle, backgroundColor: '#f8fafc'}}>R$ {service.price.toFixed(2)}</span>
                      </div>
                      <p className="text-slate-600 text-sm mb-4 line-clamp-2">{service.description}</p>
                      <div className="flex items-center text-xs text-slate-500 font-medium">
                        <Clock size={14} className="mr-1" />
                        {service.durationMinutes} minutos
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Products Section */}
            <section id="products" className="scroll-mt-24">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-white drop-shadow-lg">Produtos</h2>
                <p className="text-slate-200 mt-2 text-lg drop-shadow-md">Leve a experiência da barbearia para casa</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {products.map(product => (
                  <div key={product.id} className="flex bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-white/20 overflow-hidden hover:shadow-2xl transition-all">
                    <div className="w-1/3 bg-slate-50 relative">
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover absolute inset-0 mix-blend-multiply" />
                    </div>
                    <div className="w-2/3 p-6 flex flex-col justify-center">
                      <h3 className="font-bold text-slate-900 text-lg">{product.name}</h3>
                      <p className="text-sm text-slate-500 mt-1 mb-4 line-clamp-2">{product.description}</p>
                      <span className={`font-bold text-${theme}-600 text-xl`} style={secondaryColorStyle}>R$ {product.price.toFixed(2)}</span>
                      <Button size="sm" className={`mt-3 w-full bg-${theme}-900`} style={primaryButtonStyle} onClick={() => navigate('/login')}>Comprar</Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Info & Contact Section */}
            <section id="info" className="scroll-mt-24 bg-white/90 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl">
                <div className="grid md:grid-cols-2 gap-12">
                    <div>
                        <h2 className={`text-3xl font-bold text-slate-900 mb-8`}>Informações & Contato</h2>
                        <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                                <div className={`bg-${theme}-100 p-3 rounded-xl text-${theme}-700`} style={{ backgroundColor: currentTenant.secondaryColor ? `${currentTenant.secondaryColor}20` : undefined, color: currentTenant.secondaryColor }}>
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-lg">Endereço</h4>
                                    <p className="text-slate-600">Rua da Barbearia, 123<br/>Centro, São Paulo - SP</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className={`bg-${theme}-100 p-3 rounded-xl text-${theme}-700`} style={{ backgroundColor: currentTenant.secondaryColor ? `${currentTenant.secondaryColor}20` : undefined, color: currentTenant.secondaryColor }}>
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-lg">Telefone</h4>
                                    <p className="text-slate-600">{currentTenant.contactPhone || '(11) 99999-9999'}</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className={`bg-${theme}-100 p-3 rounded-xl text-${theme}-700`} style={{ backgroundColor: currentTenant.secondaryColor ? `${currentTenant.secondaryColor}20` : undefined, color: currentTenant.secondaryColor }}>
                                    <Mail size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-lg">Email</h4>
                                    <p className="text-slate-600">{currentTenant.contactEmail || `contato@${currentTenant.slug}.com.br`}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                        <h2 className={`text-2xl font-bold text-slate-900 mb-6`}>Horário de Funcionamento</h2>
                        <div className="space-y-4">
                            {currentTenant.schedule ? (
                                <div className="space-y-2">
                                    {currentTenant.schedule.map(day => (
                                        <div key={day.day} className="flex justify-between border-b border-slate-200 pb-1 text-sm">
                                            <span className="font-medium text-slate-700">{day.day}</span>
                                            {day.isOpen ? (
                                                <span className="text-slate-900">{day.openTime} - {day.closeTime}</span>
                                            ) : (
                                                <span className="text-slate-400 italic">Fechado</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-slate-700 whitespace-pre-line text-lg font-medium">{currentTenant.openingHours || 'Seg-Sex: 09:00 - 18:00'}</div>
                            )}
                        </div>
                        <div className="mt-8">
                             <Button className={`w-full bg-${theme}-900 hover:bg-${theme}-800 py-4 text-lg shadow-xl`} style={primaryButtonStyle} onClick={() => navigate(currentUser ? '/book' : '/login')}>
                                Agendar Agora
                             </Button>
                        </div>
                    </div>
                </div>
            </section>

          </div>
          
          {/* Footer */}
          <footer className="bg-black/80 backdrop-blur-md border-t border-white/10 py-10 mt-12 text-white">
            <div className="container mx-auto px-4 text-center">
              <p className="opacity-60">&copy; {new Date().getFullYear()} {currentTenant.name}. Powered by Sharp.</p>
            </div>
          </footer>
      </div>
    </div>
  );
};