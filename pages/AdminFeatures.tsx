
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { ImageUpload } from '../components/ImageUpload';
import { Trash2, Plus, Save, Image as ImageIcon, CheckCircle, XCircle, Clock, Upload, User, Heart, Edit2, Ban, Check, Power, Video, X, History, Calendar, Award, Copy, Scissors, ShoppingBag, Trophy, Archive, Lock, MessageCircle, Send, Sparkles, Settings, Star, Filter, Search, ChevronRight, Users, Gift } from 'lucide-react';
import { Service, Product, User as UserType, DaySchedule, FeedPost, Tenant } from '../types';
import { generateServiceDescription } from '../services/geminiService';

// Shared Dark Theme Input Style for Admin Features
const darkInputClass = "w-full border-2 border-slate-300 rounded-xl p-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-bold text-lg";
const darkLabelClass = "block text-sm font-black text-slate-900 mb-2 uppercase tracking-widest";

// --- Admin Appointments Page ---
export const AdminAppointments = () => {
  const { appointments, updateAppointmentStatus, editAppointment, services, barbers, addAppointment, currentTenant, currentUser, users, sendManualReminder } = useApp();
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockData, setBlockData] = useState({ date: '', time: '', barberId: '' });
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<number | 'all'>('all');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  const getServiceName = (id: number) => {
      if (id === -1) return <span className="text-red-600 font-black uppercase text-xs">Horário Bloqueado</span>;
      return services.find(s => s.id === id)?.name || 'Serviço removido';
  };
  
  const handleBlockTime = () => {
      if (!currentTenant) return;
      const finalBarberId = currentUser?.role === 'barber' ? currentUser.id : (blockData.barberId ? Number(blockData.barberId) : undefined);

      addAppointment({
          tenantId: currentTenant.id,
          userId: -1,
          serviceId: -1,
          barberId: finalBarberId,
          date: blockData.date,
          time: blockData.time,
          status: 'blocked',
          clientName: 'Administrador'
      });
      setShowBlockModal(false);
      setBlockData({ date: '', time: '', barberId: '' });
  };

  const handleReassignBarber = (apptId: number, newBarberId: string) => {
      const bId = newBarberId === 'all' ? undefined : Number(newBarberId);
      editAppointment(apptId, { barberId: bId });
  };

  const isAdmin = currentUser?.role === 'owner' || currentUser?.role === 'manager';
  const effectiveFilter = isAdmin ? selectedBarberFilter : currentUser?.id;

  const filteredAppointments = appointments.filter(appt => {
      if (effectiveFilter !== 'all' && effectiveFilter !== undefined) {
          if (appt.barberId !== effectiveFilter) return false;
      }
      if (activeTab === 'upcoming') {
          return ['pending', 'confirmed', 'blocked'].includes(appt.status);
      } else {
          return ['completed', 'cancelled'].includes(appt.status);
      }
  });

  const sortedAppointments = filteredAppointments.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return activeTab === 'upcoming' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
  });

  const getClientStats = (clientName: string) => {
      const clientAppts = appointments.filter(a => a.clientName === clientName && a.status === 'completed');
      const totalCuts = clientAppts.length;
      const lastCut = clientAppts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      const userObj = users.find(u => u.name === clientName);
      return { totalCuts, lastCut, points: userObj?.loyaltyPoints || 0 };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Agenda de Atendimentos</h1>
        <Button onClick={() => setShowBlockModal(true)} variant="danger" className="shadow-lg font-black">
            <Ban size={20} className="mr-2" />
            Trancar Horário
        </Button>
      </header>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
        <div className="flex bg-slate-200 p-1.5 rounded-xl self-start">
            <button onClick={() => setActiveTab('upcoming')} className={`px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'upcoming' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>Pendentes / Agendados</button>
            <button onClick={() => setActiveTab('history')} className={`px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>Histórico</button>
        </div>
        {isAdmin && (
            <div className="flex space-x-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                <button onClick={() => setSelectedBarberFilter('all')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors whitespace-nowrap border-2 ${selectedBarberFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>Todos</button>
                {barbers.map(barber => (
                    <button key={barber.id} onClick={() => setSelectedBarberFilter(barber.id)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors whitespace-nowrap border-2 ${selectedBarberFilter === barber.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>{barber.name}</button>
                ))}
            </div>
        )}
      </div>
      
      <div className="bg-white rounded-2xl shadow-xl border-2 border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b-2 border-slate-100 text-[11px] uppercase tracking-[2px] font-black text-slate-500">
              <tr>
                <th className="p-5">Cliente</th>
                <th className="p-5">Serviço</th>
                <th className="p-5">Profissional</th>
                <th className="p-5">Data/Hora</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedAppointments.length === 0 ? (
                 <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-black uppercase tracking-widest italic">Nenhum atendimento encontrado.</td></tr>
              ) : (
                sortedAppointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-5 font-black text-slate-900">
                        <button onClick={() => setSelectedClient(appt.clientName)} className="hover:text-blue-600 hover:underline text-left">{appt.clientName}</button>
                    </td>
                    <td className="p-5 text-slate-700 font-bold">{getServiceName(appt.serviceId)}</td>
                    <td className="p-5 text-slate-700">
                      {isAdmin && appt.status === 'pending' ? (
                        <select className="bg-slate-100 border-none text-[10px] font-black uppercase tracking-widest text-slate-700 focus:ring-0 cursor-pointer hover:bg-slate-200 rounded-lg px-3 py-1.5" value={appt.barberId || 'all'} onChange={(e) => handleReassignBarber(appt.id, e.target.value)}>
                            <option value="all">Escolher Barbeiro</option>
                            {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                      ) : (
                         <span className="text-sm font-bold uppercase text-slate-500">{barbers.find(b => b.id === appt.barberId)?.name || 'Qualquer'}</span>
                      )}
                    </td>
                    <td className="p-5 text-slate-600 text-sm font-black">{new Date(appt.date).toLocaleDateString()} <span className="mx-1 text-slate-300">|</span> {appt.time}</td>
                    <td className="p-5">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[1px] shadow-sm ${appt.status === 'confirmed' ? 'bg-green-100 text-green-700 border-2 border-green-200' : appt.status === 'completed' ? 'bg-blue-100 text-blue-700 border-2 border-blue-200' : appt.status === 'cancelled' ? 'bg-red-100 text-red-700 border-2 border-red-200' : appt.status === 'blocked' ? 'bg-slate-100 text-slate-600 border-2 border-slate-200' : 'bg-yellow-100 text-yellow-700 border-2 border-yellow-200'}`}>{appt.status}</span>
                    </td>
                    <td className="p-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {appt.status === 'pending' && (
                            <>
                            <button onClick={() => updateAppointmentStatus(appt.id, 'confirmed')} className="text-green-600 hover:bg-green-100 p-2.5 rounded-xl border-2 border-transparent hover:border-green-200 transition-all shadow-sm" title="Confirmar"><CheckCircle size={22} /></button>
                            <button onClick={() => updateAppointmentStatus(appt.id, 'cancelled')} className="text-red-600 hover:bg-red-100 p-2.5 rounded-xl border-2 border-transparent hover:border-red-200 transition-all shadow-sm" title="Cancelar"><XCircle size={22} /></button>
                            </>
                        )}
                        {appt.status === 'confirmed' && (
                            <>
                            <button onClick={() => updateAppointmentStatus(appt.id, 'completed')} className="text-blue-600 hover:bg-blue-100 p-2.5 rounded-xl border-2 border-transparent hover:border-blue-200 transition-all shadow-sm" title="Marcar como Concluído"><CheckCircle size={22} /></button>
                            <button onClick={() => sendManualReminder(appt.id)} className="text-green-600 hover:bg-green-100 p-2.5 rounded-xl border-2 border-transparent hover:border-green-200 transition-all shadow-sm" title="Enviar SMS Twilio"><MessageCircle size={22}/></button>
                            </>
                        )}
                        {appt.status === 'blocked' && (
                            <button onClick={() => updateAppointmentStatus(appt.id, 'cancelled')} className="text-red-600 hover:bg-red-100 p-2.5 rounded-xl transition-all shadow-sm" title="Desbloquear"><Trash2 size={22} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedClient && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] p-4 backdrop-blur-md">
              <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm p-10 animate-scale-in relative border-4 border-slate-100">
                  <button onClick={() => setSelectedClient(null)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 bg-slate-100 rounded-full p-2"><X size={20} /></button>
                  <div className="flex flex-col items-center mb-10">
                      <div className="w-28 h-28 bg-slate-900 rounded-[2rem] flex items-center justify-center mb-6 shadow-xl rotate-3">
                          <User size={56} className="text-white -rotate-3" />
                      </div>
                      <h3 className="text-3xl font-black text-slate-900 tracking-tight text-center">{selectedClient}</h3>
                      <span className="text-xs font-black text-indigo-600 uppercase tracking-[3px] mt-2">Dossiê do Cliente</span>
                  </div>
                  {(() => {
                      const stats = getClientStats(selectedClient);
                      return (
                          <div className="space-y-4">
                              <div className="flex items-center justify-between p-5 bg-yellow-50 rounded-2xl border-2 border-yellow-100">
                                  <div className="flex items-center text-yellow-800 font-black text-sm uppercase"><Award size={20} className="mr-3" /> Fidelidade</div>
                                  <span className="text-2xl font-black text-yellow-600">{stats.points} pts</span>
                              </div>
                              <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border-2 border-slate-100">
                                  <div className="flex items-center text-slate-700 font-black text-sm uppercase"><History size={20} className="mr-3" /> Cortes</div>
                                  <span className="text-2xl font-black text-slate-900">{stats.totalCuts}</span>
                              </div>
                              <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border-2 border-slate-100">
                                  <div className="flex items-center text-slate-700 font-black text-sm uppercase"><Clock size={20} className="mr-3" /> Última Visita</div>
                                  <span className="text-sm font-black text-slate-900">{stats.lastCut ? new Date(stats.lastCut.date).toLocaleDateString() : 'N/A'}</span>
                              </div>
                              <div className="pt-6">
                                  <Button className="w-full bg-green-600 hover:bg-green-700 py-4 font-black uppercase tracking-widest shadow-xl" onClick={() => window.open(`https://wa.me/5511999999999`)}><MessageCircle size={20} className="mr-2"/> WhatsApp</Button>
                              </div>
                          </div>
                      );
                  })()}
              </div>
          </div>
      )}
    </div>
  );
};

// --- Admin Services Page ---
export const AdminServices = () => {
    const { services, addService, removeService } = useApp();
    const [isAdding, setIsAdding] = useState(false);
    const [newService, setNewService] = useState<Omit<Service, 'id' | 'tenantId'>>({ name: '', description: '', price: 0, durationMinutes: 30, imageUrl: '' });
    const [isGeneratingAi, setIsGeneratingAi] = useState(false);

    const handleAdd = () => {
        addService(newService);
        setIsAdding(false);
        setNewService({ name: '', description: '', price: 0, durationMinutes: 30, imageUrl: '' });
    };

    const handleAiDescription = async () => {
        if (!newService.name) return;
        setIsGeneratingAi(true);
        try {
            const desc = await generateServiceDescription(newService.name);
            setNewService({ ...newService, description: desc || '' });
        } catch (e) {
            console.error(e);
        } finally {
            setIsGeneratingAi(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Gestão de Serviços</h1>
                <Button onClick={() => setIsAdding(true)} className="font-black px-8"><Plus size={20} className="mr-2"/> Novo Serviço</Button>
            </header>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map(s => (
                    <div key={s.id} className="bg-white p-5 rounded-[2rem] border-2 border-slate-100 shadow-sm group hover:border-indigo-600 transition-all duration-300">
                        <img src={s.imageUrl} className="w-full h-48 object-cover rounded-2xl mb-5 shadow-lg" />
                        <div className="flex justify-between items-start">
                            <h3 className="font-black text-xl text-slate-900 uppercase">{s.name}</h3>
                            <button onClick={() => removeService(s.id)} className="text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors"><Trash2 size={18}/></button>
                        </div>
                        <p className="text-sm font-medium text-slate-500 line-clamp-2 mt-2 leading-relaxed">{s.description}</p>
                        <div className="mt-6 pt-6 border-t-2 border-slate-50 flex justify-between items-center">
                            <span className="font-black text-2xl text-slate-900">R$ {s.price.toFixed(2)}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full text-slate-500">{s.durationMinutes} min</span>
                        </div>
                    </div>
                ))}
            </div>

            {isAdding && (
                <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] p-4 backdrop-blur-md">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg p-10 animate-scale-in text-slate-900 border-4 border-slate-100">
                        <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Cadastrar Serviço</h3>
                        <div className="space-y-5">
                            <ImageUpload label="Imagem de Capa" value={newService.imageUrl} onChange={val => setNewService({...newService, imageUrl: val})} />
                            <div>
                                <label className={darkLabelClass}>Nome do Serviço</label>
                                <input className={darkInputClass} value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} placeholder="Ex: Corte Degradê Navalhado" />
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className={darkLabelClass}>Descrição</label>
                                    <button onClick={handleAiDescription} disabled={isGeneratingAi} className="text-[10px] font-black text-indigo-600 flex items-center uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full hover:bg-indigo-100 disabled:opacity-50 transition-colors">
                                        <Sparkles size={12} className="mr-2" /> {isGeneratingAi ? 'Gerando...' : 'Gerar com IA'}
                                    </button>
                                </div>
                                <textarea className={`${darkInputClass} resize-none min-h-[100px] text-base`} rows={3} value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Descreva os diferenciais do seu corte..." />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className={darkLabelClass}>Preço (R$)</label>
                                    <input type="number" className={darkInputClass} value={newService.price} onChange={e => setNewService({...newService, price: Number(e.target.value)})} />
                                </div>
                                <div>
                                    <label className={darkLabelClass}>Tempo (min)</label>
                                    <input type="number" className={darkInputClass} value={newService.durationMinutes} onChange={e => setNewService({...newService, durationMinutes: Number(e.target.value)})} />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-4 mt-10 pt-8 border-t-2 border-slate-50">
                            <Button variant="outline" onClick={() => setIsAdding(false)} className="font-black">Cancelar</Button>
                            <Button onClick={handleAdd} className="font-black px-10">Salvar Serviço</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Admin Products Page ---
export const AdminProducts = () => {
    const { products, addProduct, removeProduct } = useApp();
    const [isAdding, setIsAdding] = useState(false);
    const [newProduct, setNewProduct] = useState<Omit<Product, 'id' | 'tenantId'>>({ name: '', description: '', price: 0, imageUrl: '', stock: 0 });

    const handleAdd = () => {
        addProduct(newProduct);
        setIsAdding(false);
        setNewProduct({ name: '', description: '', price: 0, imageUrl: '', stock: 0 });
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Estoque de Produtos</h1>
                <Button onClick={() => setIsAdding(true)} className="font-black px-8"><Plus size={20} className="mr-2"/> Novo Produto</Button>
            </header>

            <div className="bg-white rounded-[2rem] shadow-xl border-2 border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b-2 border-slate-100 text-[11px] uppercase tracking-[2px] text-slate-500 font-black">
                        <tr>
                            <th className="p-5">Produto</th>
                            <th className="p-5">Preço Unitário</th>
                            <th className="p-5 text-center">Estoque Atual</th>
                            <th className="p-5 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {products.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-5 flex items-center space-x-5">
                                    <img src={p.imageUrl} className="w-14 h-14 rounded-2xl border-2 border-slate-100 object-cover shadow-sm" />
                                    <span className="font-black text-slate-900 text-lg uppercase tracking-tight">{p.name}</span>
                                </td>
                                <td className="p-5 text-slate-700 font-black text-xl">R$ {p.price.toFixed(2)}</td>
                                <td className="p-5 text-center">
                                    <span className={`inline-block px-4 py-1 rounded-full font-black text-xs uppercase tracking-widest ${p.stock <= 5 ? 'bg-red-100 text-red-700 border-2 border-red-200' : 'bg-green-100 text-green-700 border-2 border-green-200'}`}>
                                        {p.stock} unidades
                                    </span>
                                </td>
                                <td className="p-5 text-right">
                                    <button onClick={() => removeProduct(p.id)} className="text-red-500 hover:bg-red-50 p-3 rounded-2xl transition-colors"><Trash2 size={20}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isAdding && (
                <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] p-4 backdrop-blur-md">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-scale-in border-4 border-slate-100">
                        <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Novo Produto</h3>
                        <div className="space-y-6">
                            <ImageUpload label="Foto do Produto" value={newProduct.imageUrl} onChange={val => setNewProduct({...newProduct, imageUrl: val})} />
                            <div>
                                <label className={darkLabelClass}>Nome</label>
                                <input className={darkInputClass} value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} placeholder="Ex: Pomada Efeito Seco" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className={darkLabelClass}>Preço (R$)</label>
                                    <input type="number" className={darkInputClass} value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                                </div>
                                <div>
                                    <label className={darkLabelClass}>Qtd. Inicial</label>
                                    <input type="number" className={darkInputClass} value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-4 mt-10 pt-8 border-t-2 border-slate-50">
                            <Button variant="outline" onClick={() => setIsAdding(false)} className="font-black">Cancelar</Button>
                            <Button onClick={handleAdd} className="font-black px-10">Salvar Produto</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Admin Staff Page ---
export const AdminStaff = () => {
    const { barbers, addBarber, updateBarber, removeBarber } = useApp();
    const [isAdding, setIsAdding] = useState(false);
    const [newBarber, setNewBarber] = useState({ name: '', phone: '', email: '', avatarUrl: '' });

    const handleAdd = () => {
        addBarber(newBarber);
        setIsAdding(false);
        setNewBarber({ name: '', phone: '', email: '', avatarUrl: '' });
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Gestão da Equipe</h1>
                <Button onClick={() => setIsAdding(true)} className="font-black px-8"><Plus size={20} className="mr-2"/> Convidar Barbeiro</Button>
            </header>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {barbers.map(b => (
                    <div key={b.id} className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm relative overflow-hidden group hover:border-slate-900 transition-all duration-300">
                        <div className={`absolute top-6 right-6 p-2 rounded-full ${b.active ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-300'}`}>
                            <Power size={18} className="fill-current" />
                        </div>
                        <div className="flex flex-col items-center mb-8">
                            <img src={b.avatarUrl} className="w-24 h-24 rounded-[2rem] object-cover border-4 border-slate-50 shadow-lg group-hover:scale-110 transition-transform duration-500" />
                            <h3 className="font-black text-2xl text-slate-900 mt-4 tracking-tight">{b.name}</h3>
                            <p className="text-xs font-black text-indigo-600 uppercase tracking-[3px] mt-1">{b.role}</p>
                        </div>
                        <div className="space-y-3 mb-8 bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                            <div className="flex items-center text-sm font-bold text-slate-700"><MessageCircle size={16} className="mr-3 text-slate-400"/> {b.phone}</div>
                            <div className="flex items-center text-sm font-bold text-slate-700 truncate"><Lock size={16} className="mr-3 text-slate-400"/> {b.email || 'Acesso pendente'}</div>
                        </div>
                        <div className="flex gap-3">
                            <Button size="sm" variant="outline" className="flex-1 font-black text-[10px] uppercase tracking-widest border-2" onClick={() => updateBarber(b.id, { active: !b.active })}>
                                {b.active ? 'Suspender' : 'Ativar'}
                            </Button>
                            <Button size="sm" variant="danger" className="p-3 rounded-xl shadow-lg shadow-red-100" onClick={() => removeBarber(b.id)}><Trash2 size={20}/></Button>
                        </div>
                    </div>
                ))}
            </div>

            {isAdding && (
                <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] p-4 backdrop-blur-md">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-scale-in border-4 border-slate-100">
                        <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Novo Barbeiro</h3>
                        <div className="space-y-6">
                            <ImageUpload label="Avatar / Foto" value={newBarber.avatarUrl} onChange={val => setNewBarber({...newBarber, avatarUrl: val})} />
                            <div>
                                <label className={darkLabelClass}>Nome Completo</label>
                                <input className={darkInputClass} value={newBarber.name} onChange={e => setNewBarber({...newBarber, name: e.target.value})} placeholder="João da Silva" />
                            </div>
                            <div>
                                <label className={darkLabelClass}>WhatsApp</label>
                                <input className={darkInputClass} value={newBarber.phone} onChange={e => setNewBarber({...newBarber, phone: e.target.value})} placeholder="(11) 99999-9999" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-4 mt-10 pt-8 border-t-2 border-slate-50">
                            <Button variant="outline" onClick={() => setIsAdding(false)} className="font-black">Cancelar</Button>
                            <Button onClick={handleAdd} className="font-black px-10">Convidar Agora</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Admin Feed Page ---
export const AdminFeed = () => {
    const { feed, approveFeedPost, removeFeedPost, addFeedPost, currentUser } = useApp();
    const [newPost, setNewPost] = useState({ content: '', imageUrl: '' });

    const handlePost = () => {
        addFeedPost(newPost);
        setNewPost({ content: '', imageUrl: '' });
    };

    const isAdmin = currentUser?.role === 'owner' || currentUser?.role === 'manager';

    return (
        <div className="max-w-2xl mx-auto space-y-10 pb-16">
            <div className="bg-white rounded-[2rem] p-8 shadow-xl border-2 border-slate-100">
                <h3 className="font-black text-xl text-slate-900 mb-6 uppercase tracking-tight">Nova publicação</h3>
                <textarea className="w-full border-2 border-slate-200 rounded-2xl p-5 text-slate-900 font-bold focus:ring-4 focus:ring-slate-100 focus:border-slate-900 outline-none transition-all mb-6 resize-none min-h-[120px]" placeholder="Publique uma novidade ou promoção..." rows={3} value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} />
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                    <ImageUpload label="" value={newPost.imageUrl} onChange={val => setNewPost({...newPost, imageUrl: val})} className="!space-y-0" />
                    <Button onClick={handlePost} disabled={!newPost.content} className="font-black px-10 uppercase tracking-widest"><Send size={18} className="mr-3"/> Publicar</Button>
                </div>
            </div>

            <div className="space-y-8">
                {feed.map(post => (
                    <div key={post.id} className="bg-white rounded-[2.5rem] border-2 border-slate-100 shadow-xl overflow-hidden animate-fade-in hover:border-slate-200 transition-all">
                        <div className="p-6 border-b-2 border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[2px]">{new Date(post.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                            <div className="flex items-center space-x-2">
                                {!post.approved && isAdmin && (
                                    <Button size="sm" onClick={() => approveFeedPost(post.id)} className="bg-green-600 hover:bg-green-700 font-black uppercase text-[9px] tracking-widest">Aprovar Post</Button>
                                )}
                                {isAdmin && (
                                    <button onClick={() => removeFeedPost(post.id)} className="text-slate-400 hover:text-red-500 transition-colors p-2"><Trash2 size={20}/></button>
                                )}
                            </div>
                        </div>
                        <div className="p-10">
                            <p className="text-slate-900 font-bold text-lg leading-relaxed">{post.content}</p>
                        </div>
                        {post.imageUrl && <img src={post.imageUrl} className="w-full h-auto border-y-2 border-slate-50" />}
                        <div className="p-6 bg-slate-50 flex items-center space-x-8 text-slate-500">
                            <div className="flex items-center text-sm font-black uppercase tracking-widest text-slate-400"><Heart size={20} className="mr-3 text-red-500 fill-current"/> {post.likes} <span className="ml-1 text-slate-300">Likes</span></div>
                            {!post.approved && <div className="text-[9px] font-black text-amber-700 bg-amber-100 px-4 py-1 rounded-full border-2 border-amber-200 uppercase tracking-[2px]">Aguardando Aprovação</div>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Admin Loyalty Page ---
export const AdminLoyalty = () => {
    const { currentTenant, updateLoyaltySettings, services, products, users } = useApp();
    
    const config = currentTenant?.loyaltyProgram || { 
        active: false, 
        requiredPoints: 10, 
        rewardDescription: '', 
        eligibleServiceIds: [], 
        rewardServiceIds: [], 
        rewardProductIds: [] 
    };

    const toggleEligibleService = (id: number) => {
        const ids = config.eligibleServiceIds || [];
        const newIds = ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id];
        updateLoyaltySettings({ ...config, eligibleServiceIds: newIds });
    };

    const toggleRewardService = (id: number) => {
        const ids = config.rewardServiceIds || [];
        const newIds = ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id];
        updateLoyaltySettings({ ...config, rewardServiceIds: newIds });
    };

    const toggleRewardProduct = (id: number) => {
        const ids = config.rewardProductIds || [];
        const newIds = ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id];
        updateLoyaltySettings({ ...config, rewardProductIds: newIds });
    };

    const participatingUsers = users
        .filter(u => u.role === 'client' && (u.loyaltyPoints || 0) > 0)
        .sort((a, b) => (b.loyaltyPoints || 0) - (a.loyaltyPoints || 0));

    return (
        <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-fade-in">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">CRM & Fidelidade</h1>
                    <p className="text-slate-600 font-bold text-lg mt-1 italic">Dê o próximo passo na fidelização dos seus clientes.</p>
                </div>
                <div className="flex items-center space-x-5 bg-white p-4 px-8 rounded-[2rem] border-4 border-slate-100 shadow-lg">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-[3px]">Ativar Programa</span>
                    <button 
                        onClick={() => updateLoyaltySettings({ ...config, active: !config.active })} 
                        className={`w-16 h-8 rounded-full relative transition-all duration-500 shadow-inner ${config.active ? 'bg-indigo-600' : 'bg-slate-300'}`}
                    >
                        <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform shadow-xl ${config.active ? 'translate-x-9' : 'translate-x-1'}`}></div>
                    </button>
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    
                    {/* General Rules Card */}
                    <div className="bg-white p-10 rounded-[3rem] border-4 border-slate-100 shadow-xl space-y-10">
                        <div className="flex items-center gap-5 text-indigo-600 border-b-4 border-slate-50 pb-8">
                            <div className="p-4 bg-indigo-50 rounded-[1.5rem]"><Trophy size={32} className="fill-current" /></div>
                            <h3 className="font-black text-2xl text-slate-900 uppercase tracking-tighter">1. Regra de Pontuação</h3>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-10">
                            <div>
                                <label className={darkLabelClass}>Meta da Cartela (Visitas)</label>
                                <input 
                                    type="number" 
                                    className={darkInputClass} 
                                    value={config.requiredPoints} 
                                    onChange={e => updateLoyaltySettings({...config, requiredPoints: Number(e.target.value)})} 
                                />
                                <p className="text-[11px] text-slate-400 mt-4 font-black uppercase tracking-widest leading-relaxed">Quantas vezes o cliente deve vir para ganhar o prêmio.</p>
                            </div>
                            <div className="bg-indigo-900 p-8 rounded-[2rem] shadow-2xl flex flex-col justify-center border-b-8 border-indigo-700">
                                 <p className="text-sm font-bold text-indigo-100 leading-relaxed uppercase tracking-wider">
                                     <span className="text-white font-black block mb-2">Funcionamento:</span> 
                                     O cliente ganhará <span className="text-yellow-400 font-black text-lg">1 ponto</span> automático toda vez que concluir um serviço selecionado abaixo.
                                 </p>
                            </div>
                        </div>

                        <div className="pt-8">
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-[3px] mb-6 flex items-center">
                                <Scissors size={20} className="mr-3 text-slate-400" /> Serviços que somam pontos
                            </h4>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {services.map(s => (
                                    <button 
                                        key={s.id} 
                                        onClick={() => toggleEligibleService(s.id)}
                                        className={`group flex items-center justify-between p-6 rounded-[1.5rem] border-4 transition-all text-left ${
                                            (config.eligibleServiceIds || []).includes(s.id)
                                                ? 'border-indigo-600 bg-indigo-50 shadow-md'
                                                : 'border-slate-50 bg-slate-50/50 hover:border-slate-200'
                                        }`}
                                    >
                                        <span className={`font-black text-base uppercase tracking-tight ${ (config.eligibleServiceIds || []).includes(s.id) ? 'text-indigo-900' : 'text-slate-400'}`}>{s.name}</span>
                                        {(config.eligibleServiceIds || []).includes(s.id) ? <CheckCircle size={24} className="text-indigo-600 fill-current" /> : <div className="w-6 h-6 rounded-full border-4 border-slate-200"></div>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Rewards Selection Card */}
                    <div className="bg-white p-10 rounded-[3rem] border-4 border-slate-100 shadow-xl space-y-10">
                        <div className="flex items-center gap-5 text-emerald-600 border-b-4 border-slate-50 pb-8">
                            <div className="p-4 bg-emerald-50 rounded-[1.5rem]"><Gift size={32} className="fill-current" /></div>
                            <h3 className="font-black text-2xl text-slate-900 uppercase tracking-tighter">2. Menu de Prêmios</h3>
                        </div>
                        <p className="text-slate-600 font-black text-sm uppercase tracking-widest leading-relaxed italic">Selecione quais itens o cliente poderá ESCOLHER ao completar os pontos necessários:</p>

                        <div className="space-y-12">
                            <div>
                                <h4 className="text-xs font-black text-slate-900 uppercase tracking-[4px] mb-6 flex items-center">
                                     Resgate de Serviços
                                </h4>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {services.map(s => (
                                        <button 
                                            key={s.id} 
                                            onClick={() => toggleRewardService(s.id)}
                                            className={`flex items-center justify-between p-6 rounded-[1.5rem] border-4 transition-all text-left ${
                                                (config.rewardServiceIds || []).includes(s.id)
                                                    ? 'border-emerald-600 bg-emerald-50 shadow-md scale-[1.02]'
                                                    : 'border-slate-50 bg-slate-50/50 hover:border-slate-200'
                                            }`}
                                        >
                                            <span className={`font-black text-base uppercase tracking-tight ${ (config.rewardServiceIds || []).includes(s.id) ? 'text-emerald-900' : 'text-slate-400'}`}>{s.name}</span>
                                            {(config.rewardServiceIds || []).includes(s.id) ? <CheckCircle size={24} className="text-emerald-600 fill-current" /> : <div className="w-6 h-6 rounded-full border-4 border-slate-200"></div>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs font-black text-slate-900 uppercase tracking-[4px] mb-6 flex items-center">
                                     Resgate de Produtos
                                </h4>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {products.map(p => (
                                        <button 
                                            key={p.id} 
                                            onClick={() => toggleRewardProduct(p.id)}
                                            className={`flex items-center justify-between p-6 rounded-[1.5rem] border-4 transition-all text-left ${
                                                (config.rewardProductIds || []).includes(p.id)
                                                    ? 'border-emerald-600 bg-emerald-50 shadow-md scale-[1.02]'
                                                    : 'border-slate-50 bg-slate-50/50 hover:border-slate-200'
                                            }`}
                                        >
                                            <span className={`font-black text-base uppercase tracking-tight ${ (config.rewardProductIds || []).includes(p.id) ? 'text-emerald-900' : 'text-slate-400'}`}>{p.name}</span>
                                            {(config.rewardProductIds || []).includes(p.id) ? <CheckCircle size={24} className="text-emerald-600 fill-current" /> : <div className="w-6 h-6 rounded-full border-4 border-slate-200"></div>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ranking Users */}
                <div className="space-y-8">
                    <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl sticky top-24 border-t-[12px] border-indigo-600">
                        <div className="flex items-center justify-between mb-10 border-b border-white/10 pb-6">
                             <h3 className="font-black text-xl uppercase tracking-tighter flex items-center">
                                <Users size={24} className="mr-3 text-indigo-400" />
                                Clientes Fiéis
                             </h3>
                             <span className="bg-indigo-600 px-4 py-1.5 rounded-full text-xs font-black shadow-lg">{participatingUsers.length}</span>
                        </div>

                        <div className="space-y-6 max-h-[550px] overflow-y-auto pr-3 custom-scrollbar">
                            {participatingUsers.map((user, index) => {
                                const progress = ((user.loyaltyPoints || 0) / config.requiredPoints) * 100;
                                const isComplete = (user.loyaltyPoints || 0) >= config.requiredPoints;
                                
                                return (
                                    <div key={user.id} className="bg-white/5 border-2 border-white/5 rounded-[2rem] p-6 transition-all hover:bg-white/10 group">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center font-black text-slate-500 text-xs shadow-inner">
                                                    #{index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-black text-base truncate w-24 uppercase tracking-tighter">{user.name}</p>
                                                    <p className="text-[10px] text-slate-500 font-black tracking-widest">{user.phone}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={`text-2xl font-black ${isComplete ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]' : 'text-white'}`}>
                                                    {user.loyaltyPoints}
                                                </span>
                                                <span className="text-[10px] text-slate-500 font-black ml-1 uppercase tracking-widest">pts</span>
                                            </div>
                                        </div>
                                        
                                        <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden shadow-inner p-0.5">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-1000 ${isComplete ? 'bg-gradient-to-r from-yellow-400 to-amber-500 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'bg-indigo-500'}`} 
                                                style={{ width: `${Math.min(100, progress)}%` }}
                                            ></div>
                                        </div>
                                        
                                        {isComplete && (
                                            <div className="mt-4 flex items-center text-[10px] font-black text-yellow-400 uppercase tracking-[3px] animate-pulse">
                                                <Award size={14} className="mr-2" /> Cartela Completa!
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {participatingUsers.length === 0 && (
                                <div className="text-center py-20 text-slate-600 font-black uppercase tracking-widest opacity-30 italic">Ranking vazio.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Admin Settings Page ---
export const AdminSettings = () => {
    const { currentTenant, updateTenant } = useApp();
    const [form, setForm] = useState<Partial<Tenant>>(currentTenant || {});

    const handleSave = () => {
        updateTenant(form);
        alert('Configurações salvas!');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Configurações da Unidade</h1>
                <Button onClick={handleSave} className="font-black px-10"><Save size={20} className="mr-3"/> Salvar Tudo</Button>
            </header>

            <div className="grid md:grid-cols-2 gap-10">
                <div className="bg-white p-10 rounded-[3rem] border-4 border-slate-100 shadow-xl space-y-8">
                    <h3 className="font-black text-xl text-slate-900 uppercase flex items-center tracking-tighter"><Settings className="mr-3 text-slate-400" /> Identidade Pública</h3>
                    <ImageUpload label="Logo da Unidade" value={form.logoUrl || ''} onChange={val => setForm({...form, logoUrl: val})} />
                    <ImageUpload label="Imagem de Fundo (Home)" value={form.coverUrl || ''} onChange={val => setForm({...form, coverUrl: val})} />
                    <div>
                        <label className={darkLabelClass}>Nome da Barbearia</label>
                        <input className={darkInputClass} value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    </div>
                    <div>
                        <label className={darkLabelClass}>Slogan Principal</label>
                        <input className={darkInputClass} value={form.tagline} onChange={e => setForm({...form, tagline: e.target.value})} />
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[3rem] border-4 border-slate-100 shadow-xl space-y-8 h-fit">
                    <h3 className="font-black text-xl text-slate-900 uppercase flex items-center tracking-tighter"><Archive className="mr-3 text-slate-400" /> Branding & Estilo</h3>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className={darkLabelClass}>Cor de Ação</label>
                            <div className="flex flex-col gap-3">
                                <input type="color" className="h-14 w-full p-1 rounded-xl border-2 border-slate-100 bg-white cursor-pointer" value={form.primaryColor || '#000000'} onChange={e => setForm({...form, primaryColor: e.target.value})} />
                                <input className={`${darkInputClass} text-sm font-mono`} value={form.primaryColor} onChange={e => setForm({...form, primaryColor: e.target.value})} />
                            </div>
                        </div>
                        <div>
                            <label className={darkLabelClass}>Cor de Destaque</label>
                            <div className="flex flex-col gap-3">
                                <input type="color" className="h-14 w-full p-1 rounded-xl border-2 border-slate-100 bg-white cursor-pointer" value={form.secondaryColor || '#000000'} onChange={e => setForm({...form, secondaryColor: e.target.value})} />
                                <input className={`${darkInputClass} text-sm font-mono`} value={form.secondaryColor} onChange={e => setForm({...form, secondaryColor: e.target.value})} />
                            </div>
                        </div>
                    </div>
                    <div className="pt-10 border-t-4 border-slate-50">
                        <h3 className="font-black text-slate-900 uppercase tracking-tighter mb-6">Redes Sociais</h3>
                        <div className="space-y-6">
                            <div>
                                <label className={darkLabelClass}>Instagram (URL)</label>
                                <input className={darkInputClass} value={form.instagramUrl} onChange={e => setForm({...form, instagramUrl: e.target.value})} placeholder="https://instagram.com/perfil" />
                            </div>
                            <div>
                                <label className={darkLabelClass}>Facebook (URL)</label>
                                <input className={darkInputClass} value={form.facebookUrl} onChange={e => setForm({...form, facebookUrl: e.target.value})} placeholder="https://facebook.com/perfil" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
