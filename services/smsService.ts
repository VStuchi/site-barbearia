import { Appointment, Tenant } from '../types';

/**
 * In a production environment, this would call a backend API
 * that interacts with Twilio, MessageBird, or a WhatsApp Business API.
 */

export const sendSmsNotification = async (appointment: Appointment, tenant: Tenant, type: 'confirmation' | 'reminder' | 'cancellation') => {
    const phone = appointment.userId === -1 ? tenant.contactPhone : 'Cliente'; // Simulated
    const messages = {
        confirmation: `Olá ${appointment.clientName}! Seu agendamento na ${tenant.name} para o dia ${appointment.date} às ${appointment.time} foi CONFIRMADO. ✂️`,
        reminder: `Lembrete: Você tem um horário na ${tenant.name} hoje às ${appointment.time}. Esperamos por você! 💈`,
        cancellation: `Olá ${appointment.clientName}, seu agendamento na ${tenant.name} para ${appointment.date} foi cancelado. Entre em contato para reagendar.`
    };

    const message = messages[type];
    
    // Simulate API Latency
    console.log(`[SMS SERVICE] Sending to ${phone}: "${message}"`);
    
    // In a real browser app, we could open a WhatsApp link as a fallback
    // const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log(`[SMS SERVICE] Message sent successfully via Twilio Provider.`);
            resolve({ success: true, sid: 'SM' + Math.random().toString(36).substring(7) });
        }, 800);
    });
};
