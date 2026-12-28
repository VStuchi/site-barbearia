import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { ChevronLeft, Check, Calendar as CalendarIcon, Clock, User } from 'lucide-react';
import { Service, User as UserType } from '../types';

export const Booking = () => {
  const { services, addAppointment, currentUser, currentTenant, barbers, appointments } = useApp();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<1|2|3|4>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<UserType | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  // Standard slot range, can be dynamic
  const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

  // Filter only active barbers
  const activeBarbers = barbers.filter(b => b.active !== false); // Default active if undefined

  const getDayName = (dateStr: string) => {
      const date = new Date(dateStr + 'T00:00:00'); // Ensure local time parsing
      const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
      return days[date.getDay()];
  };

  const isSlotAvailable = (date: string, time: string) => {
      // 1. Check if shop is open and not lunch break
      if (currentTenant?.schedule) {
          const dayName = getDayName(date);
          const daySchedule = currentTenant.schedule.find(d => d.day === dayName);
          
          if (!daySchedule || !daySchedule.isOpen) return false;
          
          // Simple string comparison for time (HH:MM)
          if (time < daySchedule.openTime || time >= daySchedule.closeTime) return false;
          
          // Check lunch break
          if (daySchedule.lunchStart && daySchedule.lunchEnd) {
              if (time >= daySchedule.lunchStart && time < daySchedule.lunchEnd) return false;
          }
      }

      // 2. Check appointments collisions
      if (selectedBarber) {
          return !appointments.some(a => 
            a.date === date && 
            a.time === time && 
            a.status !== 'cancelled' && 
            (a.barberId === selectedBarber.id || a.barberId === undefined) // Check specific barber OR global block
          );
      }
      
      // If "Any Professional", check if *all* barbers are busy?
      // Simplified: Check if there is a 'blocked' status globally.
      return !appointments.some(a => a.date === date && a.time === time && a.status === 'blocked');
  };

  const handleConfirm = () => {
    if (selectedService && selectedDate && selectedTime && currentUser && currentTenant) {
      addAppointment({
        tenantId: currentTenant.id,
        userId: currentUser.id,
        serviceId: selectedService.id,
        barberId: selectedBarber?.id,
        date: selectedDate,
        time: selectedTime,
        status: 'pending',
        clientName: currentUser.name
      });
      navigate('/dashboard');
    }
  };

  const theme = currentTenant?.themeColor || 'slate';

  return (
    <div className="max-w-3xl mx-auto animate-fade-in pb-20">
      <header className="mb-8 flex items-center">
        <button onClick={() => step > 1 ? setStep((s) => s-1 as any) : navigate(-1)} className="mr-4 p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Novo Agendamento</h1>
           <div className="flex items-center space-x-2 mt-2">
             {[1,2,3,4].map(i => (
                 <div key={i} className={`h-2 w-8 rounded-full ${step >= i ? `bg-${theme}-900` : 'bg-slate-200'}`}></div>
             ))}
           </div>
        </div>
      </header>

      {/* STEP 1: SERVICES */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">1. Selecione o Serviço</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {services.map(service => (
              <div 
                key={service.id}
                onClick={() => { setSelectedService(service); setStep(2); }}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-900 hover:shadow-md cursor-pointer transition-all flex space-x-4 group"
              >
                <img src={service.imageUrl} alt={service.name} className="w-24 h-24 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className={`font-bold text-slate-900 group-hover:text-${theme}-600 transition-colors`}>{service.name}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{service.description}</p>
                  <div className="flex items-center justify-between mt-3">
                     <span className="font-semibold text-slate-900">R$ {service.price.toFixed(2)}</span>
                     <span className="text-xs text-slate-400 flex items-center"><Clock size={12} className="mr-1"/> {service.durationMinutes} min</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: BARBER SELECTION */}
      {step === 2 && (
        <div className="space-y-4 animate-fade-in">
           <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-slate-900">2. Escolha o Profissional</h2>
                <button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-slate-700">Voltar</button>
           </div>
           <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {activeBarbers.map(barber => (
                    <div 
                        key={barber.id}
                        onClick={() => { setSelectedBarber(barber); setStep(3); }}
                        className="bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-900 hover:shadow-md cursor-pointer text-center group"
                    >
                        <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-3 flex items-center justify-center text-slate-500 group-hover:bg-slate-200 transition-colors overflow-hidden">
                            {barber.avatarUrl ? <img src={barber.avatarUrl} className="w-full h-full object-cover"/> : <User size={32} />}
                        </div>
                        <h3 className="font-bold text-slate-900">{barber.name}</h3>
                        <p className="text-xs text-slate-500">Barbeiro</p>
                    </div>
                ))}
                {/* Option for "Any" if desired */}
                <div 
                        onClick={() => { setSelectedBarber(null); setStep(3); }} // Assuming null means "Any"
                        className="bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-900 hover:shadow-md cursor-pointer text-center group flex flex-col justify-center items-center"
                    >
                        <div className="w-20 h-20 bg-slate-100 rounded-full mb-3 flex items-center justify-center text-slate-500 group-hover:bg-slate-200">
                             <Clock size={32} />
                        </div>
                        <h3 className="font-bold text-slate-900">Qualquer Profissional</h3>
                        <p className="text-xs text-slate-500">Primeiro disponível</p>
                    </div>
           </div>
        </div>
      )}

      {/* STEP 3: DATE & TIME */}
      {step === 3 && (
        <div className="bg-white rounded-xl shadow-sm border p-6 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-900">3. Data e Hora</h2>
            <button onClick={() => setStep(2)} className="text-sm text-slate-500 hover:text-slate-700">Voltar</button>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Selecione a Data</label>
            <div className="relative">
              <input 
                type="date" 
                className="w-full p-3 border rounded-lg pl-10 focus:ring-2 focus:ring-slate-900 outline-none"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
              <CalendarIcon className="absolute left-3 top-3.5 text-slate-400" size={18} />
            </div>
          </div>

          {selectedDate && (
            <div className="animate-fade-in">
              <label className="block text-sm font-medium text-slate-700 mb-2">Horários Disponíveis ({getDayName(selectedDate)})</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {timeSlots.map(time => {
                    const available = isSlotAvailable(selectedDate, time);
                    return (
                        <button
                            key={time}
                            disabled={!available}
                            onClick={() => setSelectedTime(time)}
                            className={`py-2 px-4 rounded-lg text-sm font-medium border transition-colors ${
                            selectedTime === time 
                            ? `bg-${theme}-900 text-white border-${theme}-900` 
                            : available 
                                ? 'bg-white text-slate-700 border-slate-200 hover:border-slate-400' 
                                : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed decoration-slate-300 line-through'
                            }`}
                        >
                            {time}
                        </button>
                    )
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-end">
             <Button className={`bg-${theme}-900`} disabled={!selectedDate || !selectedTime} onClick={() => setStep(4)}>
               Revisar e Confirmar
             </Button>
          </div>
        </div>
      )}

      {/* STEP 4: CONFIRM */}
      {step === 4 && selectedService && (
        <div className="bg-white rounded-xl shadow-lg border p-8 text-center max-w-md mx-auto animate-fade-in">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Confirmar Agendamento</h2>
          <p className="text-slate-500 mb-8">Verifique os detalhes abaixo antes de confirmar.</p>

          <div className="bg-slate-50 rounded-xl p-6 text-left space-y-4 mb-8">
            <div className="flex justify-between">
               <span className="text-slate-500">Serviço</span>
               <span className="font-medium text-slate-900">{selectedService.name}</span>
            </div>
            <div className="flex justify-between">
               <span className="text-slate-500">Profissional</span>
               <span className="font-medium text-slate-900">{selectedBarber ? selectedBarber.name : 'Qualquer Profissional'}</span>
            </div>
            <div className="flex justify-between">
               <span className="text-slate-500">Data</span>
               <span className="font-medium text-slate-900">{new Date(selectedDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
               <span className="text-slate-500">Horário</span>
               <span className="font-medium text-slate-900">{selectedTime}</span>
            </div>
            <div className="border-t pt-4 flex justify-between">
               <span className="text-slate-900 font-bold">Total</span>
               <span className="font-bold text-slate-900">R$ {selectedService.price.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
              <Button className={`w-full bg-${theme}-900`} size="lg" onClick={handleConfirm}>
                Confirmar Agendamento
              </Button>
              <button onClick={() => setStep(3)} className="text-sm text-slate-500 hover:text-slate-700 py-2">
                  Voltar e Corrigir
              </button>
          </div>
          <p className="text-xs text-slate-400 mt-4">Você receberá uma confirmação via WhatsApp.</p>
        </div>
      )}
    </div>
  );
};