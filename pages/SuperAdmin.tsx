import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Tenant, Product, Service } from '../types';
import { LayoutDashboard, Users, ShoppingBag, Scissors, Search, Filter, Edit2, Trash2, CheckCircle, XCircle, ArrowRight, Activity, MapPin, Globe, Instagram, Facebook, DollarSign, Star, Zap } from 'lucide-react';
import { ImageUpload } from '../components/ImageUpload';

export const SuperAdmin = () => {
  const { tenants, users, allProducts, allServices, updateTenant, deleteTenant, logout } = useApp();
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [filterActive, setFilterActive] = useState<boolean | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Editing state for detail view
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Tenant>>({});

  const filteredTenants = tenants.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterActive === 'all' ? true : filterActive ? (t.active !== false) : (t.active === false);
      return matchesSearch && matchesFilter;
  });

  const handleOpenDetail = (tenant: Tenant) => {
      setSelectedTenant(tenant);
      setEditForm(tenant);
      setIsEditing(false);
      setView('detail');
  };

  const handleSave = () => {
      if (selectedTenant && editForm) {
          updateTenant({ ...editForm, id: selectedTenant.id });
          setSelectedTenant({ ...selectedTenant, ...editForm } as Tenant);
          setIsEditing(false);
          alert('Barbearia atualizada com sucesso.');
      }
  };

  const handleDelete = (id: number) => {
      if (confirm('Tem certeza que deseja excluir esta barbearia? Esta ação é irreversível.')) {
          deleteTenant(id);
          setView('list');
      }
  };

  const getTenantStats = (tenantId: number) => {
      // Mock data generation for demo purposes since User model lacks tenantId linkage in mock
      const employeeCount = Math.floor(Math.random() * 6) + 3; // Random 3-8 employees
      const productCount = allProducts.filter(p => p.tenantId === tenantId).length;
      const serviceCount = allServices.filter(s => s.tenantId === tenantId).length;
      
      // Mock Performance Metrics
      const revenue = (Math.random() * 15000 + 5000).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const nps = Math.floor(Math.random() * 15) + 85; // 85-100 NPS
      const satisfaction = (Math.random() * 0.5 + 4.5).toFixed(1); // 4.5 - 5.0 stars

      return { employeeCount, productCount, serviceCount, revenue, nps, satisfaction };
  }

  // Light input style for legibility
  const inputClass = "w-full border border-slate-300 bg-white text-slate-900 p-2 rounded mt-1 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors";
  const labelClass = "text-xs font-bold text-slate-500 uppercase tracking-wide";

  if (view === 'detail' && selectedTenant) {
      const stats = getTenantStats(selectedTenant.id);
      const tenantProducts = allProducts.filter(p => p.tenantId === selectedTenant.id);
      const tenantServices = allServices.filter(s => s.tenantId === selectedTenant.id);

      return (
          <div className="min-h-screen bg-slate-50 p-8 font-sans">
              <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
                  <button onClick={() => setView('list')} className="text-slate-500 hover:text-slate-900 flex items-center mb-4 transition-colors">
                      <ArrowRight className="rotate-180 mr-2" size={20}/> Voltar para Lista
                  </button>

                  {/* Header Card */}
                  <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative">
                      <div className="h-56 bg-slate-900 relative">
                           {selectedTenant.coverUrl && <img src={selectedTenant.coverUrl} className="w-full h-full object-cover opacity-60" />}
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                           
                           <div className="absolute top-6 right-6 flex space-x-2 z-20">
                               {isEditing ? (
                                   <>
                                    <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white border-none shadow-lg transition-colors" onClick={() => setIsEditing(false)}>Cancelar</Button>
                                    <Button size="sm" className="bg-green-500 hover:bg-green-600 border-none text-white shadow-lg" onClick={handleSave}>Salvar Alterações</Button>
                                   </>
                               ) : (
                                   <Button size="sm" className="bg-white/20 hover:bg-white/30 backdrop-blur-md border-none text-white shadow-lg" onClick={() => setIsEditing(true)}>
                                       <Edit2 size={16} className="mr-2" /> Editar Perfil
                                   </Button>
                               )}
                           </div>
                      </div>
                      
                      <div className="px-8 pb-8 -mt-16 relative z-10">
                          <div className="flex flex-col md:flex-row gap-6 items-start">
                              <div className="w-32 h-32 rounded-2xl border-4 border-white bg-white shadow-xl overflow-hidden flex-shrink-0">
                                  <img src={selectedTenant.logoUrl} className="w-full h-full object-contain" />
                              </div>
                              
                              <div className="flex-1 pt-16 md:pt-16 lg:pt-20">
                                  {isEditing ? (
                                      <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm animate-fade-in">
                                          <div className="grid md:grid-cols-2 gap-6">
                                              <div>
                                                  <label className={labelClass}>Nome da Barbearia</label>
                                                  <input 
                                                    className={inputClass} 
                                                    value={editForm.name} 
                                                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                                                  />
                                              </div>
                                              <div>
                                                  <label className={labelClass}>Plano</label>
                                                  <select
                                                    className={inputClass}
                                                    value={editForm.plan}
                                                    onChange={e => setEditForm({...editForm, plan: e.target.value as any})}
                                                  >
                                                      <option value="basic">Basic</option>
                                                      <option value="pro">Pro</option>
                                                      <option value="enterprise">Enterprise</option>
                                                  </select>
                                              </div>
                                              <div>
                                                  <label className={labelClass}>Proprietário</label>
                                                  <input className={inputClass} value={editForm.ownerName || ''} onChange={e => setEditForm({...editForm, ownerName: e.target.value})} />
                                              </div>
                                              <div>
                                                  <label className={labelClass}>Status</label>
                                                  <select className={inputClass} value={editForm.active === false ? 'inactive' : 'active'} onChange={e => setEditForm({...editForm, active: e.target.value === 'active'})}>
                                                      <option value="active">Ativa</option>
                                                      <option value="inactive">Desativada</option>
                                                  </select>
                                              </div>
                                              <div>
                                                  <label className={labelClass}>Instagram</label>
                                                  <input className={inputClass} value={editForm.instagramUrl || ''} onChange={e => setEditForm({...editForm, instagramUrl: e.target.value})} placeholder="https://instagram.com/..." />
                                              </div>
                                              <div>
                                                  <label className={labelClass}>Facebook</label>
                                                  <input className={inputClass} value={editForm.facebookUrl || ''} onChange={e => setEditForm({...editForm, facebookUrl: e.target.value})} placeholder="https://facebook.com/..." />
                                              </div>
                                               <div>
                                                  <label className={labelClass}>Website</label>
                                                  <input className={inputClass} value={editForm.websiteUrl || ''} onChange={e => setEditForm({...editForm, websiteUrl: e.target.value})} placeholder="https://seusite.com.br" />
                                              </div>
                                          </div>
                                      </div>
                                  ) : (
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end">
                                        <div>
                                            <h1 className="text-4xl font-bold text-slate-900">{selectedTenant.name}</h1>
                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-slate-600">
                                                <span className="flex items-center bg-slate-100 px-3 py-1 rounded-full text-sm font-medium"><Users size={16} className="mr-2 text-slate-500"/> {selectedTenant.ownerName || 'Proprietário n/d'}</span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${selectedTenant.plan === 'enterprise' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                                                    {selectedTenant.plan}
                                                </span>
                                                <span className={`flex items-center text-xs font-bold px-3 py-1 rounded-full border ${selectedTenant.active !== false ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                                    {selectedTenant.active !== false ? <CheckCircle size={14} className="mr-1"/> : <XCircle size={14} className="mr-1"/>}
                                                    {selectedTenant.active !== false ? 'ATIVA' : 'DESATIVADA'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex space-x-3 mt-4 md:mt-0">
                                             {selectedTenant.instagramUrl && <a href={selectedTenant.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white border border-slate-200 rounded-full text-pink-600 hover:bg-pink-50 transition-colors shadow-sm"><Instagram size={20}/></a>}
                                             {selectedTenant.facebookUrl && <a href={selectedTenant.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white border border-slate-200 rounded-full text-blue-600 hover:bg-blue-50 transition-colors shadow-sm"><Facebook size={20}/></a>}
                                             {selectedTenant.websiteUrl ? (
                                                 <a href={selectedTenant.websiteUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white border border-slate-200 rounded-full text-emerald-600 hover:bg-emerald-50 transition-colors shadow-sm"><Globe size={20}/></a>
                                             ) : (
                                                 <button disabled className="p-3 bg-slate-50 border border-slate-100 rounded-full text-slate-300 cursor-not-allowed"><Globe size={20}/></button>
                                             )}
                                        </div>
                                    </div>
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Stats Dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                      <div className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                              <h3 className="text-slate-500 font-medium text-xs uppercase tracking-wider">Receita Mensal (Est.)</h3>
                              <DollarSign className="text-green-500" size={20} />
                          </div>
                          <p className="text-2xl md:text-3xl font-bold text-slate-900">{stats.revenue}</p>
                          <span className="text-xs text-green-600 font-medium flex items-center mt-1">+12% vs mês anterior</span>
                      </div>
                      <div className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                              <h3 className="text-slate-500 font-medium text-xs uppercase tracking-wider">Satisfação (NPS)</h3>
                              <Activity className="text-blue-500" size={20} />
                          </div>
                          <p className="text-2xl md:text-3xl font-bold text-slate-900">{stats.nps}</p>
                          <span className="text-xs text-slate-400 mt-1">Zona de Excelência</span>
                      </div>
                      <div className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                              <h3 className="text-slate-500 font-medium text-xs uppercase tracking-wider">Funcionários</h3>
                              <Users className="text-purple-500" size={20} />
                          </div>
                          <p className="text-2xl md:text-3xl font-bold text-slate-900">{stats.employeeCount}</p>
                          <span className="text-xs text-slate-400 mt-1">Ativos na plataforma</span>
                      </div>
                      <div className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                              <h3 className="text-slate-500 font-medium text-xs uppercase tracking-wider">Avaliação Média</h3>
                              <Star className="text-yellow-500 fill-current" size={20} />
                          </div>
                          <p className="text-2xl md:text-3xl font-bold text-slate-900">{stats.satisfaction}</p>
                          <span className="text-xs text-slate-400 mt-1">Baseado em feedbacks</span>
                      </div>
                  </div>

                  {/* Lists Container */}
                  <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-white rounded-xl border shadow-sm p-6 flex flex-col h-full">
                          <div className="flex items-center justify-between mb-6">
                              <h3 className="font-bold text-lg text-slate-900 flex items-center"><Scissors className="mr-2 text-indigo-500" /> Serviços Ofertados</h3>
                              <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs font-bold">{stats.serviceCount}</span>
                          </div>
                          <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                              {tenantServices.map(s => (
                                  <div key={s.id} className="flex items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-all">
                                      <img src={s.imageUrl} className="w-12 h-12 rounded-lg object-cover bg-slate-100 mr-4 shadow-sm" />
                                      <div className="flex-1">
                                          <p className="font-bold text-slate-900">{s.name}</p>
                                          <p className="text-xs text-slate-500 line-clamp-1">{s.description}</p>
                                      </div>
                                      <span className="font-medium text-slate-900">R$ {s.price.toFixed(2)}</span>
                                  </div>
                              ))}
                              {tenantServices.length === 0 && <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-lg border border-dashed">Nenhum serviço cadastrado.</div>}
                          </div>
                      </div>

                      <div className="bg-white rounded-xl border shadow-sm p-6 flex flex-col h-full">
                          <div className="flex items-center justify-between mb-6">
                              <h3 className="font-bold text-lg text-slate-900 flex items-center"><ShoppingBag className="mr-2 text-purple-500" /> Produtos à Venda</h3>
                              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-bold">{stats.productCount}</span>
                          </div>
                           <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                              {tenantProducts.map(p => (
                                  <div key={p.id} className="flex items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-all">
                                      <img src={p.imageUrl} className="w-12 h-12 rounded-lg object-cover bg-slate-100 mr-4 shadow-sm" />
                                      <div className="flex-1">
                                          <p className="font-bold text-slate-900">{p.name}</p>
                                          <p className="text-xs text-slate-500">Estoque: <span className={p.stock > 0 ? 'text-green-600' : 'text-red-600 font-bold'}>{p.stock}</span></p>
                                      </div>
                                      <span className="font-medium text-slate-900">R$ {p.price.toFixed(2)}</span>
                                  </div>
                              ))}
                              {tenantProducts.length === 0 && <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-lg border border-dashed">Nenhum produto cadastrado.</div>}
                          </div>
                      </div>
                  </div>

                  <div className="flex justify-between items-center pt-8 border-t border-slate-200">
                       <span className="text-sm text-slate-400">ID da Barbearia: #{selectedTenant.id}</span>
                       <Button variant="danger" onClick={() => handleDelete(selectedTenant.id)}>
                           <Trash2 size={18} className="mr-2" /> Excluir Barbearia
                       </Button>
                  </div>
              </div>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Super Admin</h1>
                <p className="text-slate-500">Gestão global da plataforma multi-tenant</p>
            </div>
            <div className="flex items-center space-x-4">
                 <div className="bg-white p-2 px-4 rounded-xl shadow-sm border flex items-center text-slate-900 font-medium">
                     <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white mr-3 text-xs font-bold">SA</div>
                     Administrador
                 </div>
                 <Button variant="outline" onClick={logout} className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300">Sair</Button>
            </div>
        </header>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-xl border shadow-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-2 w-full md:w-1/2 bg-slate-50 p-2 rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                <Search className="text-slate-400 ml-2" size={20} />
                <input 
                    placeholder="Buscar barbearia por nome..." 
                    className="w-full outline-none text-slate-700 bg-transparent placeholder-slate-400"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
                {searchTerm && <button onClick={() => setSearchTerm('')} className="text-slate-400 hover:text-slate-600 px-2"><XCircle size={16}/></button>}
            </div>
            <div className="flex items-center space-x-3 w-full md:w-auto">
                <div className="flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <Filter className="text-slate-400 ml-2" size={18} />
                    <select 
                        className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer pr-2"
                        value={filterActive.toString()}
                        onChange={e => setFilterActive(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
                    >
                        <option value="all">Todas as Barbearias</option>
                        <option value="true">Apenas Ativas</option>
                        <option value="false">Apenas Inativas</option>
                    </select>
                </div>
                <Button className="whitespace-nowrap">
                    <Zap size={18} className="mr-2" /> Nova Barbearia
                </Button>
            </div>
        </div>

        {/* Tenant Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTenants.map(tenant => (
                <div 
                    key={tenant.id} 
                    onClick={() => handleOpenDetail(tenant)}
                    className={`bg-white rounded-xl border shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group ${tenant.active === false ? 'opacity-75 grayscale hover:grayscale-0' : ''}`}
                >
                    <div className="h-40 bg-slate-200 relative">
                        {tenant.coverUrl ? <img src={tenant.coverUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="w-full h-full bg-slate-800"></div>}
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                        <div className="absolute top-4 right-4">
                             <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide border shadow-sm ${tenant.plan === 'enterprise' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-white text-slate-700 border-slate-200'}`}>
                                {tenant.plan}
                             </span>
                        </div>
                    </div>
                    <div className="p-6 pt-12 relative">
                        <img src={tenant.logoUrl} className="w-20 h-20 rounded-xl bg-white p-1 border shadow-lg absolute -top-10 left-6 object-contain" />
                        <div className="flex justify-between items-start mb-2">
                             <div>
                                 <h3 className="font-bold text-xl text-slate-900 group-hover:text-blue-600 transition-colors">{tenant.name}</h3>
                                 <p className="text-sm text-slate-500">{tenant.ownerName || 'Proprietário n/d'}</p>
                             </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 my-4 py-4 border-t border-b border-slate-100">
                             <div className="text-center">
                                 <p className="text-xs text-slate-400 uppercase font-bold">Funcionários</p>
                                 <p className="font-bold text-slate-900 text-lg">{(Math.floor(Math.random() * 5) + 2)}</p>
                             </div>
                             <div className="text-center border-l border-slate-100">
                                 <p className="text-xs text-slate-400 uppercase font-bold">Receita (Est)</p>
                                 <p className="font-bold text-green-600 text-lg">R$ {(Math.random() * 10 + 5).toFixed(1)}k</p>
                             </div>
                        </div>

                        <div className="flex justify-between items-center text-sm">
                             {tenant.active === false ? (
                                 <span className="flex items-center text-red-600 font-bold bg-red-50 px-2 py-1 rounded"><XCircle size={14} className="mr-1"/> Inativa</span>
                             ) : (
                                 <span className="flex items-center text-green-600 font-bold bg-green-50 px-2 py-1 rounded"><CheckCircle size={14} className="mr-1"/> Ativa</span>
                             )}
                             
                             <span className="flex items-center text-blue-600 font-bold group-hover:translate-x-1 transition-transform">
                                 Gerenciar <ArrowRight size={16} className="ml-1" />
                             </span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};