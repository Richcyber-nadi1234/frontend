import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, isPast, startOfWeek, endOfWeek } from 'date-fns';
import { Calendar as CalendarIcon, Clock, User, CheckCircle, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
];

function BookingCalendar({ selectedDate, onSelectDate, existingBookings }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const days = useMemo(() => {
        const start = startOfWeek(startOfMonth(currentMonth));
        const end = endOfWeek(endOfMonth(currentMonth));
        return eachDayOfInterval({ start, end });
    }, [currentMonth]);

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => setCurrentMonth(prev => addDays(startOfMonth(prev), -1))}
                    className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <h3 className="text-white font-bold">{format(currentMonth, 'MMMM yyyy')}</h3>
                <button
                    onClick={() => setCurrentMonth(prev => addDays(endOfMonth(prev), 1))}
                    className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
                {weekDays.map(day => (
                    <div key={day} className="text-center text-white/40 text-sm py-2">{day}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const isSelected = selectedDate === dateStr;
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    const isPastDay = isPast(day) && !isToday(day);
                    const isTodayDay = isToday(day);

                    return (
                        <button
                            key={dateStr}
                            onClick={() => !isPastDay && isCurrentMonth && onSelectDate(dateStr)}
                            disabled={isPastDay || !isCurrentMonth}
                            className={`
                aspect-square rounded-lg text-sm font-medium transition-all flex items-center justify-center
                ${isSelected ? 'bg-yellow-500 text-black' : ''}
                ${!isSelected && isCurrentMonth && !isPastDay ? 'text-white hover:bg-white/10' : ''}
                ${!isCurrentMonth ? 'text-white/20' : ''}
                ${isPastDay ? 'text-white/20 cursor-not-allowed' : ''}
                ${isTodayDay && !isSelected ? 'ring-2 ring-yellow-500/50' : ''}
              `}
                        >
                            {format(day, 'd')}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default function SalonBooking() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const preSelectedService = urlParams.get('service');
    const preSelectedStylist = urlParams.get('stylist');

    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState(preSelectedService || '');
    const [selectedStylist, setSelectedStylist] = useState(preSelectedStylist || '');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        email: '',
        phone: '',
        notes: ''
    });

    const { data: services = [] } = useQuery({
        queryKey: ['salon-services'],
        queryFn: () => base44.entities.Service.filter({ brand: 'afrostyle_salon' }, '-popular', 100),
    });

    const { data: stylists = [] } = useQuery({
        queryKey: ['salon-stylists'],
        queryFn: () => base44.entities.Staff.filter({ brand: 'afrostyle_salon', available: true }, '-rating', 100),
    });

    const { data: existingBookings = [] } = useQuery({
        queryKey: ['salon-bookings', selectedDate],
        queryFn: () => base44.entities.Booking.filter({
            brand: 'afrostyle_salon',
            date: selectedDate,
            staff_id: selectedStylist
        }),
        enabled: !!selectedDate && !!selectedStylist,
    });

    const createBooking = useMutation({
        mutationFn: (data) => base44.entities.Booking.create(data),
        onSuccess: () => {
            toast.success('Booking confirmed!');
            setStep(5);
            queryClient.invalidateQueries(['salon-bookings']);
        },
    });

    useEffect(() => {
        const loadUser = async () => {
            try {
                const user = await base44.auth.me();
                if (user) {
                    setCustomerInfo(prev => ({
                        ...prev,
                        name: user.full_name || '',
                        email: user.email || ''
                    }));
                }
            } catch (e) { }
        };
        loadUser();
    }, []);

    const selectedServiceData = services.find(s => s.id === selectedService);
    const selectedStylistData = stylists.find(s => s.id === selectedStylist);

    const bookedSlots = existingBookings.map(b => b.time_slot);

    const dateOptions = [...Array(14)].map((_, i) => {
        const date = addDays(new Date(), i + 1);
        return {
            value: format(date, 'yyyy-MM-dd'),
            label: format(date, 'EEE, MMM d')
        };
    });

    const handleSubmit = async () => {
        const bookingData = {
            customer_email: customerInfo.email,
            customer_name: customerInfo.name,
            customer_phone: customerInfo.phone,
            brand: 'afrostyle_salon',
            service_id: selectedService,
            service_name: selectedServiceData?.name,
            staff_id: selectedStylist,
            staff_name: selectedStylistData?.name,
            date: selectedDate,
            time_slot: selectedTime,
            notes: customerInfo.notes,
            total_price: selectedServiceData?.price,
            status: 'pending'
        };

        createBooking.mutate(bookingData);

        // Send confirmation email
        try {
            await base44.integrations.Core.SendEmail({
                to: customerInfo.email,
                subject: 'Booking Confirmation - AfroStyle Salon',
                body: `Hi ${customerInfo.name},\n\nYour appointment has been booked!\n\nService: ${selectedServiceData?.name}\nStylist: ${selectedStylistData?.name}\nDate: ${format(new Date(selectedDate), 'MMMM d, yyyy')}\nTime: ${selectedTime}\nPrice: ₵${selectedServiceData?.price}\n\nWe'll send you a reminder before your appointment.\n\nSee you soon!\nAfroStyle Salon Team`
            });
        } catch (e) {
            console.log('Email notification skipped');
        }
    };

    const steps = [
        { num: 1, label: 'Service' },
        { num: 2, label: 'Stylist' },
        { num: 3, label: 'Date & Time' },
        { num: 4, label: 'Details' },
    ];

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="afrostyle_salon" />

            <section className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                            BOOK YOUR
                            <span className="text-yellow-400"> APPOINTMENT</span>
                        </h1>
                        <p className="text-white/60">Schedule your perfect styling session</p>
                    </motion.div>

                    {step < 5 && (
                        <div className="flex items-center justify-center mb-12">
                            {steps.map((s, i) => (
                                <React.Fragment key={s.num}>
                                    <motion.div
                                        className={`flex items-center gap-2 ${step >= s.num ? 'text-yellow-400' : 'text-white/30'}`}
                                        animate={{ scale: step === s.num ? 1.1 : 1 }}
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= s.num ? 'bg-yellow-500 text-black' : 'bg-white/10'
                                            }`}>
                                            {step > s.num ? <CheckCircle className="w-5 h-5" /> : s.num}
                                        </div>
                                        <span className="hidden sm:block font-medium">{s.label}</span>
                                    </motion.div>
                                    {i < steps.length - 1 && (
                                        <div className={`w-12 sm:w-20 h-0.5 mx-2 ${step > s.num ? 'bg-yellow-500' : 'bg-white/10'}`} />
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-6">Select a Service</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {services.map((service) => (
                                        <GlassCard
                                            key={service.id}
                                            className={`cursor-pointer p-5 transition-all ${selectedService === service.id
                                                    ? 'border-yellow-500 bg-yellow-500/10'
                                                    : 'hover:border-white/30'
                                                }`}
                                            onClick={() => setSelectedService(service.id)}
                                            hover={false}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-white font-bold text-lg">{service.name}</h3>
                                                    <p className="text-white/60 text-sm mt-1">{service.description}</p>
                                                    <div className="flex items-center gap-4 mt-3">
                                                        <span className="flex items-center gap-1 text-white/60 text-sm">
                                                            <Clock className="w-4 h-4" />
                                                            {service.duration} min
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xl font-bold text-yellow-400">₵{service.price}</span>
                                            </div>
                                        </GlassCard>
                                    ))}
                                </div>
                                <div className="flex justify-end mt-8">
                                    <AnimatedButton onClick={() => setStep(2)} disabled={!selectedService}>
                                        Continue
                                        <ChevronRight className="w-5 h-5" />
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-6">Choose Your Stylist</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {stylists.map((stylist) => (
                                        <GlassCard
                                            key={stylist.id}
                                            className={`cursor-pointer p-5 transition-all ${selectedStylist === stylist.id
                                                    ? 'border-yellow-500 bg-yellow-500/10'
                                                    : 'hover:border-white/30'
                                                }`}
                                            onClick={() => setSelectedStylist(stylist.id)}
                                            hover={false}
                                        >
                                            <div className="text-center">
                                                <img
                                                    src={stylist.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(stylist.name)}&background=eab308&color=000&size=80`}
                                                    alt={stylist.name}
                                                    className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border-2 border-yellow-500/30"
                                                />
                                                <h3 className="text-white font-bold">{stylist.name}</h3>
                                                <p className="text-yellow-400 text-sm capitalize mb-2">{stylist.role}</p>
                                                {stylist.rating && (
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                                        <span className="text-white text-sm">{stylist.rating}</span>
                                                        <span className="text-white/40 text-sm">({stylist.reviews_count || 0})</span>
                                                    </div>
                                                )}
                                                {stylist.specialties?.length > 0 && (
                                                    <div className="flex flex-wrap justify-center gap-1 mt-3">
                                                        {stylist.specialties.slice(0, 3).map((spec, i) => (
                                                            <span key={i} className="text-xs bg-white/10 text-white/60 px-2 py-1 rounded-full">
                                                                {spec}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </GlassCard>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-8">
                                    <AnimatedButton variant="secondary" onClick={() => setStep(1)}>
                                        <ChevronLeft className="w-5 h-5" />
                                        Back
                                    </AnimatedButton>
                                    <AnimatedButton onClick={() => setStep(3)} disabled={!selectedStylist}>
                                        Continue
                                        <ChevronRight className="w-5 h-5" />
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-6">Select Date & Time</h2>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                    {/* Calendar View */}
                                    <GlassCard className="p-6">
                                        <BookingCalendar
                                            selectedDate={selectedDate}
                                            onSelectDate={setSelectedDate}
                                            existingBookings={existingBookings}
                                        />
                                    </GlassCard>

                                    {/* Time Slots */}
                                    <div>
                                        <Label className="text-white mb-3 block">
                                            {selectedDate ? `Available times for ${format(new Date(selectedDate), 'MMMM d')}` : 'Select a date first'}
                                        </Label>
                                        {selectedDate ? (
                                            <div className="grid grid-cols-3 gap-3">
                                                {timeSlots.map((slot) => {
                                                    const isBooked = bookedSlots.includes(slot);
                                                    return (
                                                        <button
                                                            key={slot}
                                                            onClick={() => !isBooked && setSelectedTime(slot)}
                                                            disabled={isBooked}
                                                            className={`px-3 py-3 rounded-xl text-sm font-medium transition-all ${selectedTime === slot
                                                                    ? 'bg-yellow-500 text-black'
                                                                    : isBooked
                                                                        ? 'bg-white/5 text-white/20 cursor-not-allowed line-through'
                                                                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                                                                }`}
                                                        >
                                                            {slot}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="bg-white/5 rounded-xl p-8 text-center">
                                                <CalendarIcon className="w-12 h-12 text-white/20 mx-auto mb-3" />
                                                <p className="text-white/60">Select a date to see available times</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-between mt-8">
                                    <AnimatedButton variant="secondary" onClick={() => setStep(2)}>
                                        <ChevronLeft className="w-5 h-5" />
                                        Back
                                    </AnimatedButton>
                                    <AnimatedButton onClick={() => setStep(4)} disabled={!selectedDate || !selectedTime}>
                                        Continue
                                        <ChevronRight className="w-5 h-5" />
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {step === 4 && (
                            <motion.div
                                key="step4"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-6">Your Details</h2>
                                        <div className="space-y-4">
                                            <div>
                                                <Label className="text-white">Full Name</Label>
                                                <Input
                                                    value={customerInfo.name}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    placeholder="Enter your name"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Email</Label>
                                                <Input
                                                    type="email"
                                                    value={customerInfo.email}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    placeholder="your@email.com"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Phone</Label>
                                                <Input
                                                    value={customerInfo.phone}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    placeholder="+233 XX XXX XXXX"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Special Requests (Optional)</Label>
                                                <Textarea
                                                    value={customerInfo.notes}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, notes: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    placeholder="Any special requests or notes..."
                                                    rows={3}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <GlassCard glow className="p-6 h-fit">
                                        <h3 className="text-xl font-bold text-white mb-6">Booking Summary</h3>
                                        <div className="space-y-4">
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Service</span>
                                                <span className="text-white font-medium">{selectedServiceData?.name}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Stylist</span>
                                                <span className="text-white font-medium">{selectedStylistData?.name}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Date</span>
                                                <span className="text-white font-medium">{selectedDate && format(new Date(selectedDate), 'MMM d, yyyy')}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Time</span>
                                                <span className="text-white font-medium">{selectedTime}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Duration</span>
                                                <span className="text-white font-medium">{selectedServiceData?.duration} min</span>
                                            </div>
                                            <div className="border-t border-white/10 pt-4 mt-4">
                                                <div className="flex justify-between">
                                                    <span className="text-white font-bold">Total</span>
                                                    <span className="text-2xl font-bold text-yellow-400">₵{selectedServiceData?.price}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </GlassCard>
                                </div>

                                <div className="flex justify-between mt-8">
                                    <AnimatedButton variant="secondary" onClick={() => setStep(3)}>
                                        <ChevronLeft className="w-5 h-5" />
                                        Back
                                    </AnimatedButton>
                                    <AnimatedButton
                                        onClick={handleSubmit}
                                        disabled={!customerInfo.name || !customerInfo.email || !customerInfo.phone || createBooking.isPending}
                                        className="bg-gradient-to-r from-yellow-500 to-orange-500"
                                    >
                                        {createBooking.isPending ? 'Confirming...' : 'Confirm Booking'}
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {step === 5 && (
                            <motion.div
                                key="step5"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-12"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', delay: 0.2 }}
                                    className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-8"
                                >
                                    <CheckCircle className="w-12 h-12 text-black" />
                                </motion.div>
                                <h2 className="text-3xl font-bold text-white mb-4">Booking Confirmed!</h2>
                                <p className="text-white/60 mb-8 max-w-md mx-auto">
                                    Your appointment has been successfully booked. We've sent a confirmation to your email.
                                </p>
                                <GlassCard className="max-w-md mx-auto p-6 text-left mb-8">
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-white/60">Service</span>
                                            <span className="text-white">{selectedServiceData?.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-white/60">Stylist</span>
                                            <span className="text-white">{selectedStylistData?.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-white/60">Date & Time</span>
                                            <span className="text-white">{format(new Date(selectedDate), 'MMM d')} at {selectedTime}</span>
                                        </div>
                                    </div>
                                </GlassCard>
                                <AnimatedButton onClick={() => window.location.href = '/'}>
                                    Back to Home
                                </AnimatedButton>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </section>

            <Footer />
        </div>
    );
}