
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Calendar, Clock, Plus, MapPin, Home, Heart, Newspaper, Image as ImageIcon, Award, Gift, ChevronRight, CheckCircle, Star, Sparkles, TrendingUp, Scissors, ShoppingBag } from 'lucide-react';

export const ClientDashboard = () => {
  const { appointments, currentUser, currentTenant, feed, editAppointment, services, products } = useApp();
  const navigate = useNavigate();
  const [likedPosts, setLikedPosts] = useState<number[]>([]);
  
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const toggleLike = (postId: number) => {
      setLikedPosts(prev => prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]);
  };

  const isBarber = currentUser?.role === 'barber';
  const isEnterprise = currentTenant?.plan === 'enterprise';
  const loyaltyProgram = currentTenant?.loyaltyProgram;

  const myAppointments = appointments
    .filter(a => a.userId === currentUser?.id)
    .sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());

  const nextAppointment = myAppointments.find(a => 
    new Date(a.date + ' ' + a.time) > new Date() && a.status !== 'cancelled' && a.status !== 'completed'
  );

  const appointmentToReview = myAppointments.find(a => a.status === 'completed' && !a.rating);

  const handleFeedbackSubmit = (apptId: number) => {
      if (feedbackRating === 0) return;
      editAppointment(apptId, { rating: feedbackRating, feedbackComment });
      setFeedbackSubmitted(true);
      setTimeout(() => {
          setFeedbackSubmitted(false);
          setFeedbackRating(0);
          setFeedbackComment('');
      }, 3000);
  };

  const visibleFeed = feed.filter(post => post.approved);

  const getStatusConfig = (status: string) => {
      switch (status) {
          case 'confirmed': return { label: 'Confirmado', color: 'bg-green-100 text-green-700' };
          case 'completed': return { label: 'Concluído', color: 'bg-blue-100 text-blue-700' };
          case 'cancelled': return { label: 'Cancelado', color: 'bg-red-100 text-red-700' };
          default: return { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' };
      }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-12 font-sans">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Meu Painel</h1>
          <p className="text-slate-600 font-bold italic">Seu estilo, seus horários e conquistas.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
            <Button variant="outline" onClick={() => navigate('/home')} className="flex-1 md:flex-none font-black border-2 bg-white">
                <Home size={20} className="mr-2" />
                Início
            </Button>
            {!isBarber && (
                <Link to="/book" className="flex-1 md:flex-none">
                    <Button className="w-full shadow-2xl font-black uppercase tracking-widest py-4">
                        <Plus size={22} className="mr-2" />
                        Agendar
                    </Button>
                </Link>
            )}
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
              {/* AI Recommendations Card */}
              {!isBarber && (
                  <div className="bg-white rounded-[2.5rem] p-8 border-4 border-blue-50 shadow-xl flex flex-col md:flex-row items-center gap-8 group hover:border-blue-100 transition-all">
                      <div className="p-6 bg-blue-600 text-white rounded-[2rem] shadow-xl shadow-blue-200 group-hover:rotate-6 transition-transform">
                          <Sparkles size={40} />
                      </div>
                      <div className="flex-1 text-center md:text-left">
                          <h3 className="font-black text-slate-900 text-xl flex items-center justify-center md:justify-start uppercase tracking-tighter">
                              Sugestão Inteligente
                              <span className="ml-3 text-[10px] bg-blue-100 px-3 py-1 rounded-full text-blue-600 font-black tracking-widest">GEMINI AI</span>
                          </h3>
                          <p className="text-slate-600 text-base mt-2 mb-6 font-bold leading-relaxed">Pelo seu histórico, que tal renovar o visual hoje? <br/><span className="text-blue-600">Combo Barba Master + Corte</span> está em alta!</p>
                          <Button size="sm" variant="outline" onClick={() => navigate('/book')} className="text-blue-600 border-2 border-blue-200 hover:bg-blue-50 font-black px-10 rounded-2xl">RESERVAR AGORA</Button>
                      </div>
                  </div>
              )}

              {/* Status Section */}
              {nextAppointment ? (
                <div className="bg-slate-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group border-b-[12px] border-blue-600">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 opacity-20 rounded-full -translate-y-1/2 translate-x-1/2 blur-[100px] group-hover:opacity-30 transition-opacity"></div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div>
                      <span className="inline-block px-5 py-2 bg-blue-500 text-white rounded-full text-[10px] font-black uppercase tracking-[3px] mb-6 shadow-xl">
                        CONFIRMADO
                      </span>
                      <h2 className="text-4xl font-black mb-4 leading-none uppercase tracking-tighter">Tudo pronto para <br/>o seu corte!</h2>
                      <div className="flex flex-wrap items-center text-slate-300 gap-6 mt-8">
                        <div className="flex items-center bg-white/10 px-5 py-3 rounded-2xl border border-white/10 shadow-inner">
                          <Calendar size={22} className="mr-3 text-blue-400" />
                          <span className="text-base font-black uppercase tracking-tight">{new Date(nextAppointment.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</span>
                        </div>
                        <div className="flex items-center bg-white/10 px-5 py-3 rounded-2xl border border-white/10 shadow-inner">
                          <Clock size={22} className="mr-3 text-blue-400" />
                          <span className="text-base font-black uppercase tracking-tight">{nextAppointment.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 min-w-[280px] shadow-2xl">
                      <div className="flex items-start space-x-5">
                         <MapPin className="text-blue-400 mt-1 shrink-0" size={28} />
                         <div>
                            <p className="text-sm font-black text-white uppercase tracking-widest mb-1">Localização</p>
                            <p className="text-xs text-slate-300 font-bold leading-relaxed">Unidade Principal<br/>Av. das Barbearias, 1000<br/>São Paulo, SP</p>
                            <a href="#" className="text-xs font-black text-blue-400 mt-5 inline-flex items-center hover:text-blue-300 uppercase tracking-widest bg-blue-400/10 px-4 py-2 rounded-xl transition-all">
                                Abrir GPS <ChevronRight size={16} className="ml-2" />
                            </a>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-white p-10 rounded-[3rem] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center text-center group hover:border-slate-900 transition-all duration-500">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6 text-slate-400 group-hover:bg-slate-900 group-hover:text-white group-hover:rotate-12 transition-all">
                            <Calendar size={40} />
                        </div>
                        <h3 className="font-black text-slate-900 text-2xl uppercase tracking-tighter">Sem Agendas</h3>
                        <p className="text-slate-500 mb-8 font-bold italic">Bora dar aquele trato hoje?</p>
                        <Link to="/book">
                            <Button size="md" className="px-12 font-black uppercase tracking-widest shadow-2xl rounded-2xl">Agendar Agora</Button>
                        </Link>
                    </div>
                    <div className="bg-indigo-900 p-10 rounded-[3rem] border-b-[12px] border-indigo-700 flex flex-col items-center justify-center text-center group hover:shadow-2xl transition-all shadow-xl">
                         <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mb-6 text-yellow-400 group-hover:scale-110 transition-transform">
                             <TrendingUp size={40} />
                         </div>
                         <h3 className="font-black text-white text-2xl uppercase tracking-tighter">Histórico</h3>
                         <p className="text-indigo-200 mb-8 font-bold uppercase text-[10px] tracking-widest">Veja seu estilo anterior</p>
                         <button onClick={() => { document.getElementById('history-list')?.scrollIntoView({ behavior: 'smooth' }) }} className="text-xs font-black text-white bg-indigo-500 px-10 py-3 rounded-2xl shadow-xl hover:bg-indigo-400 uppercase tracking-widest transition-all">Ver Detalhes</button>
                    </div>
                </div>
              )}

              {/* History List */}
              <div id="history-list" className="scroll-mt-24">
                <h3 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tighter">Visitas Recentes</h3>
                <div className="bg-white rounded-[2.5rem] shadow-xl border-4 border-slate-50 overflow-hidden">
                  {myAppointments.length > 0 ? (
                    <div className="divide-y-2 divide-slate-50">
                      {myAppointments.map(appt => {
                        const statusConfig = getStatusConfig(appt.status);
                        const service = services.find(s => s.id === appt.serviceId);
                        return (
                            <div key={appt.id} className="p-8 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50/50 transition-colors gap-6">
                            <div className="flex items-center space-x-6">
                                <div className={`w-4 h-4 rounded-full shadow-inner ${appt.status === 'confirmed' ? 'bg-green-500' : appt.status === 'completed' ? 'bg-blue-500' : appt.status === 'cancelled' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                                <div>
                                    <p className="font-black text-slate-900 text-xl uppercase tracking-tight leading-none">{service?.name || `Serviço #${appt.serviceId}`}</p>
                                    <p className="text-sm text-slate-500 font-black mt-2 uppercase tracking-widest">{new Date(appt.date).toLocaleDateString('pt-BR')} <span className="mx-2 text-slate-200">|</span> {appt.time}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <span className="text-2xl font-black text-slate-900">R$ {service?.price.toFixed(2) || '0.00'}</span>
                                <span className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[2px] ${statusConfig.color} border-2 border-black/5 shadow-sm`}>
                                    {statusConfig.label}
                                </span>
                            </div>
                            </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-20 text-center text-slate-300 font-black uppercase tracking-[4px] italic opacity-40">Histórico Vazio.</div>
                  )}
                </div>
              </div>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-10">
              {/* LOYALTY CARD */}
              {isEnterprise && loyaltyProgram && loyaltyProgram.active && !isBarber && (
                  <div className="bg-indigo-950 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group border-t-[10px] border-yellow-500">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-yellow-500 rounded-full blur-[70px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
                      <div className="relative z-10">
                          <div className="flex justify-between items-start mb-10 border-b border-white/10 pb-8">
                              <div>
                                  <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tighter">
                                      <Award className="text-yellow-400" size={32} />
                                      Cartela
                                  </h3>
                                  <p className="text-indigo-300 text-xs mt-2 font-black uppercase tracking-[3px]">Meta: {loyaltyProgram.requiredPoints} Visitas</p>
                              </div>
                              <div className="text-right">
                                  <div className="text-5xl font-black text-yellow-400 leading-none">{currentUser?.loyaltyPoints || 0}</div>
                                  <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-2">Ponto(s)</div>
                              </div>
                          </div>

                          {/* Stamp Grid */}
                          <div className="grid grid-cols-5 gap-4 mb-10">
                              {Array.from({ length: loyaltyProgram.requiredPoints }).map((_, i) => {
                                  const isFilled = i < (currentUser?.loyaltyPoints || 0);
                                  return (
                                      <div key={i} className={`aspect-square rounded-2xl flex items-center justify-center border-4 transition-all duration-700 ${isFilled ? 'bg-yellow-400 border-yellow-300 text-indigo-950 shadow-[0_0_15px_rgba(250,204,21,0.5)] scale-110' : 'bg-white/5 border-white/5 text-white/5'}`}>
                                          {isFilled ? <CheckCircle size={24} className="animate-scale-in" /> : <Scissors size={18} />}
                                      </div>
                                  );
                              })}
                          </div>
                          
                          {/* Reward List */}
                          <div className="space-y-6">
                              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[4px] border-b border-white/5 pb-3">Prêmios para Escolher:</h4>
                              <div className="space-y-3 max-h-56 overflow-y-auto custom-scrollbar pr-3">
                                  {loyaltyProgram.rewardServiceIds?.map(id => {
                                      const s = services.find(srv => srv.id === id);
                                      return s ? (
                                          <div key={id} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border-2 border-white/5 hover:bg-white/10 transition-colors">
                                              <Scissors size={18} className="text-indigo-400" />
                                              <span className="text-sm font-black text-slate-100 uppercase tracking-tight">{s.name}</span>
                                          </div>
                                      ) : null;
                                  })}
                                  {loyaltyProgram.rewardProductIds?.map(id => {
                                      const p = products.find(prd => prd.id === id);
                                      return p ? (
                                          <div key={id} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border-2 border-white/5 hover:bg-white/10 transition-colors">
                                              <ShoppingBag size={18} className="text-emerald-400" />
                                              <span className="text-sm font-black text-slate-100 uppercase tracking-tight">{p.name}</span>
                                          </div>
                                      ) : null;
                                  })}
                              </div>
                          </div>

                          {currentUser?.loyaltyPoints && currentUser.loyaltyPoints >= loyaltyProgram.requiredPoints && (
                               <div className="mt-10 bg-yellow-400 p-6 rounded-[2rem] text-center shadow-2xl animate-pulse border-b-8 border-yellow-600">
                                   <p className="text-lg font-black text-indigo-950 uppercase tracking-tighter leading-tight">CARTELA COMPLETA! 🎉</p>
                                   <p className="text-[10px] font-black text-indigo-900/60 uppercase mt-1 tracking-widest">Resgate seu prêmio hoje mesmo.</p>
                               </div>
                          )}
                      </div>
                  </div>
              )}

              {/* NEWS FEED PREVIEW */}
              <div className="bg-white rounded-[3rem] border-4 border-slate-50 shadow-xl overflow-hidden">
                 <div className="p-8 border-b-4 border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-black text-xl text-slate-900 uppercase tracking-tighter">News Feed</h3>
                    <div className="p-2 bg-white rounded-full shadow-sm"><ChevronRight size={20} className="text-slate-400" /></div>
                 </div>
                 <div className="divide-y-2 divide-slate-50">
                    {visibleFeed.slice(0, 3).map(post => (
                        <div key={post.id} className="p-8 hover:bg-slate-50 transition-all cursor-pointer group" onClick={() => navigate('/home#feed')}>
                            <p className="text-sm text-slate-800 font-bold line-clamp-2 leading-relaxed mb-4">{post.content}</p>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(post.date).toLocaleDateString()}</span>
                                {/* e.stopPropagation() added to Heart container to fix unintended redirect */}
                                <div className="flex items-center text-slate-400 text-xs font-black bg-white px-4 py-2 rounded-xl shadow-sm hover:text-red-500 transition-colors" 
                                     onClick={(e) => { e.stopPropagation(); toggleLike(post.id); }}>
                                    <Heart size={16} className={`mr-2 transition-all ${likedPosts.includes(post.id) ? 'text-red-500 fill-current scale-125' : 'group-hover:text-red-500'}`} /> 
                                    {post.likes + (likedPosts.includes(post.id) ? 1 : 0)}
                                </div>
                            </div>
                        </div>
                    ))}
                 </div>
              </div>
          </div>
      </div>
    </div>
  );
};
