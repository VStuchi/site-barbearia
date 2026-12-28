import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { analyzeAppointmentTrend } from '../services/geminiService';
import { Button } from '../components/Button';
import { Sparkles, Calendar, Users, DollarSign, Activity, Zap, TrendingUp, Scissors, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const { appointments, services, cartTotal, currentTenant } = useApp();
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const navigate = useNavigate();
  
  const completedAppointments = appointments.filter(a => a.status === 'completed');
  const totalRevenue = completedAppointments.reduce((acc, appt) => {
      const service = services.find(s => s.id === appt.serviceId);
      return acc + (service ? service.price : 0);
  }, 0);

  const averageTicket = completedAppointments.length > 0 ? totalRevenue / completedAppointments.length : 0;

  // Chart Data
  const weeklyData = [
    { name: 'Seg', total: 4, revenue: 180 },
    { name: 'Ter', total: 3, revenue: 135 },
    { name: 'Qua', total: 2, revenue: 90 },
    { name: 'Qui', total: 6, revenue: 270 },
    { name: 'Sex', total: 8, revenue: 360 },
    { name: 'Sáb', total: 12, revenue: 540 },
    { name: 'Dom', total: 1, revenue: 45 },
  ];

  const handleGenerateInsight = async () => {
    setLoadingAi(true);
    try {
        const result = await analyzeAppointmentTrend(appointments);
        setAiInsight(result);
    } catch {
        setTimeout(() => {
           setAiInsight("Insight de IA (Demo): Você tem uma taxa de retorno de 65% para o serviço 'Corte Clássico'. Sugerimos uma promoção de fidelidade para 'Barba Terapia' para aumentar o ticket médio cruzado.");
        }, 1500);
    } finally {
        setLoadingAi(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white p-6 rounded-xl border shadow-sm group hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-4">
         <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">{title}</h3>
         <div className={`p-2 rounded-lg ${color} bg-opacity-10 text-opacity-100 group-hover:scale-110 transition-transform`}>
           <Icon size={20} className={color.replace('bg-', 'text-')} />
         </div>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
      {trend && (
          <p className={`text-xs mt-2 flex items-center font-bold ${trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp size={14} className="mr-1" /> {trend} que o mês passado
          </p>
      )}
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-900">Painel de Gestão</h1>
            <p className="text-slate-500 text-sm">Bem-vindo, {currentTenant?.name}. Aqui estão os números do seu negócio.</p>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
           <Button size="sm" onClick={handleGenerateInsight} disabled={loadingAi} className="flex-1 md:flex-none">
              <Sparkles size={16} className="mr-2" />
              {loadingAi ? 'Analisando...' : 'IA Business Insight'}
           </Button>
        </div>
      </header>
      
      {aiInsight && (
        <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl flex items-start space-x-4 animate-slide-in shadow-xl text-white">
           <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
               <Zap className="fill-current" size={24} />
           </div>
           <div>
              <h4 className="font-bold text-lg mb-1 flex items-center">
                  Sugerido pelo Gemini
                  <span className="ml-2 text-[10px] bg-blue-600 px-1.5 py-0.5 rounded text-white uppercase tracking-tighter">BETA</span>
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed">{aiInsight}</p>
           </div>
        </div>
      )}

      {/* Primary Metrics */}
      <div className="grid md:grid-cols-4 gap-6">
        <StatCard title="Agendamentos Hoje" value={appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length} icon={Calendar} color="bg-blue-500" />
        <StatCard title="Ticket Médio" value={`R$ ${averageTicket.toFixed(2)}`} icon={Activity} color="bg-purple-500" trend="+4.2%" />
        <StatCard title="Receita Bruta" value={`R$ ${totalRevenue.toFixed(2)}`} icon={DollarSign} color="bg-green-500" trend="+15.8%" />
        <StatCard title="Taxa Retenção" value="78%" icon={Users} color="bg-amber-500" trend="+2.1%" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main BI Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border shadow-sm">
           <div className="flex justify-between items-center mb-6">
               <div>
                   <h3 className="font-bold text-slate-900">Performance de Receita</h3>
                   <p className="text-xs text-slate-500">Fluxo financeiro dos últimos 7 dias</p>
               </div>
               <select className="text-xs bg-slate-50 border p-1 rounded font-medium outline-none">
                   <option>Últimos 7 dias</option>
                   <option>Último mês</option>
               </select>
           </div>
           <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={weeklyData}>
                 <defs>
                   <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                 <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                 <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                 <Area type="monotone" dataKey="revenue" stroke="#0f172a" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 mb-2">Ações Rápidas</h3>
            <button onClick={() => navigate('/admin/appointments')} className="w-full flex items-center p-3 rounded-xl border hover:bg-slate-50 transition-colors group">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100"><Calendar size={18}/></div>
                <div className="ml-3 text-left">
                    <p className="text-sm font-bold text-slate-900">Nova Agenda</p>
                    <p className="text-xs text-slate-500">Agendar manualmente</p>
                </div>
            </button>
            <button onClick={() => navigate('/admin/feed')} className="w-full flex items-center p-3 rounded-xl border hover:bg-slate-50 transition-colors group">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100"><TrendingUp size={18}/></div>
                <div className="ml-3 text-left">
                    <p className="text-sm font-bold text-slate-900">Promover Post</p>
                    <p className="text-xs text-slate-500">Impulsionar no Feed</p>
                </div>
            </button>
            <button onClick={() => navigate('/admin/loyalty')} className="w-full flex items-center p-3 rounded-xl border hover:bg-slate-50 transition-colors group">
                <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg group-hover:bg-yellow-100"><Zap size={18}/></div>
                <div className="ml-3 text-left">
                    <p className="text-sm font-bold text-slate-900">Liberar Cupom</p>
                    <p className="text-xs text-slate-500">Campanha de pontos</p>
                </div>
            </button>
            <button onClick={() => window.open('https://wa.me/support', '_blank')} className="w-full flex items-center p-3 rounded-xl border hover:bg-slate-50 transition-colors group">
                <div className="p-2 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-100"><MessageCircle size={18}/></div>
                <div className="ml-3 text-left">
                    <p className="text-sm font-bold text-slate-900">Suporte Twilio</p>
                    <p className="text-xs text-slate-500">Gestão de SMS/Whatsapp</p>
                </div>
            </button>
        </div>
      </div>
    </div>
  );
};
