import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays } from 'date-fns';
import { Clock, CheckCircle, ChevronLeft, ChevronRight, Upload, X, Truck, MapPin } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];

export default function SneakerBooking() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const preSelectedService = urlParams.get('service');

    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState(preSelectedService || '');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [pickupOption, setPickupOption] = useState('dropoff');
    const [photos, setPhotos] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: ''
    });

    const { data: services = [] } = useQuery({
        queryKey: ['sneaker-services'],
        queryFn: () => base44.entities.Service.filter({ brand: 'sneaker_studio' }, '-popular', 100),
    });

    const createBooking = useMutation({
        mutationFn: (data) => base44.entities.Booking.create(data),
        onSuccess: () => {
            toast.success('Booking confirmed!');
            setStep(5);
            queryClient.invalidateQueries(['sneaker-bookings']);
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

    const dateOptions = [...Array(14)].map((_, i) => {
        const date = addDays(new Date(), i + 1);
        return {
            value: format(date, 'yyyy-MM-dd'),
            label: format(date, 'EEE, MMM d')
        };
    });

    const handlePhotoUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        try {
            const uploadedUrls = [];
            for (const file of files) {
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                uploadedUrls.push(file_url);
            }
            setPhotos([...photos, ...uploadedUrls]);
        } catch (error) {
            toast.error('Failed to upload photos');
        }
        setUploading(false);
    };

    const removePhoto = (index) => {
        setPhotos(photos.filter((_, i) => i !== index));
    };

    const handleSubmit = () => {
        createBooking.mutate({
            customer_email: customerInfo.email,
            customer_name: customerInfo.name,
            customer_phone: customerInfo.phone,
            brand: 'sneaker_studio',
            service_id: selectedService,
            service_name: selectedServiceData?.name,
            date: selectedDate,
            time_slot: selectedTime,
            notes: customerInfo.notes,
            sneaker_photos: photos,
            pickup_option: pickupOption,
            total_price: selectedServiceData?.price,
            status: 'pending'
        });
    };

    const steps = [
        { num: 1, label: 'Service' },
        { num: 2, label: 'Photos' },
        { num: 3, label: 'Schedule' },
        { num: 4, label: 'Details' },
    ];

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" />

            <section className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                            BOOK YOUR
                            <span className="text-yellow-500"> CLEANING</span>
                        </h1>
                        <p className="text-white/60">Get your sneakers looking fresh again</p>
                    </motion.div>

                    {/* Progress Steps */}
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

                    {/* Step Content */}
                    <AnimatePresence mode="wait">
                        {/* Step 1: Select Service */}
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-6">Select Cleaning Service</h2>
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
                                                    <p className="text-white/60 text-sm mt-1 line-clamp-2">{service.description}</p>
                                                    <div className="flex items-center gap-4 mt-3">
                                                        <span className="flex items-center gap-1 text-white/60 text-sm">
                                                            <Clock className="w-4 h-4" />
                                                            {service.duration} min
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xl font-bold text-yellow-500">₵{service.price}</span>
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

                        {/* Step 2: Upload Photos */}
                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-2">Upload Sneaker Photos</h2>
                                <p className="text-white/60 mb-6">Help us assess the condition of your sneakers</p>

                                {/* Upload Area */}
                                <div className="mb-6">
                                    <label className="block">
                                        <div className="border-2 border-dashed border-white/20 rounded-2xl p-8 text-center cursor-pointer hover:border-yellow-500/50 transition-colors">
                                            <Upload className="w-12 h-12 text-white/40 mx-auto mb-4" />
                                            <p className="text-white/60 mb-2">
                                                {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
                                            </p>
                                            <p className="text-white/40 text-sm">PNG, JPG up to 10MB</p>
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="hidden"
                                            onChange={handlePhotoUpload}
                                            disabled={uploading}
                                        />
                                    </label>
                                </div>

                                {/* Uploaded Photos */}
                                {photos.length > 0 && (
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                                        {photos.map((photo, i) => (
                                            <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                                                <img src={photo} alt={`Sneaker ${i + 1}`} className="w-full h-full object-cover" />
                                                <button
                                                    onClick={() => removePhoto(i)}
                                                    className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex justify-between mt-8">
                                    <AnimatedButton variant="secondary" onClick={() => setStep(1)}>
                                        <ChevronLeft className="w-5 h-5" />
                                        Back
                                    </AnimatedButton>
                                    <AnimatedButton onClick={() => setStep(3)}>
                                        Continue
                                        <ChevronRight className="w-5 h-5" />
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3: Schedule */}
                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-2xl font-bold text-white mb-6">Schedule Drop-off</h2>

                                {/* Pickup Option */}
                                <div className="mb-8">
                                    <Label className="text-white mb-3 block">How would you like to proceed?</Label>
                                    <RadioGroup value={pickupOption} onValueChange={setPickupOption} className="grid grid-cols-2 gap-4">
                                        <label className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${pickupOption === 'dropoff' ? 'bg-yellow-500/20 border border-yellow-500' : 'bg-white/5 border border-white/10'
                                            }`}>
                                            <RadioGroupItem value="dropoff" className="text-yellow-500" />
                                            <div className="flex items-center gap-3">
                                                <MapPin className="w-5 h-5 text-yellow-500" />
                                                <div>
                                                    <p className="text-white font-medium">Drop Off</p>
                                                    <p className="text-white/60 text-sm">Bring to our studio</p>
                                                </div>
                                            </div>
                                        </label>
                                        <label className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${pickupOption === 'pickup' ? 'bg-yellow-500/20 border border-yellow-500' : 'bg-white/5 border border-white/10'
                                            }`}>
                                            <RadioGroupItem value="pickup" className="text-yellow-500" />
                                            <div className="flex items-center gap-3">
                                                <Truck className="w-5 h-5 text-yellow-500" />
                                                <div>
                                                    <p className="text-white font-medium">Pickup</p>
                                                    <p className="text-white/60 text-sm">We'll come to you</p>
                                                </div>
                                            </div>
                                        </label>
                                    </RadioGroup>
                                </div>

                                {/* Date Selection */}
                                <div className="mb-8">
                                    <Label className="text-white mb-3 block">Select Date</Label>
                                    <div className="flex gap-3 overflow-x-auto pb-4">
                                        {dateOptions.map((date) => (
                                            <button
                                                key={date.value}
                                                onClick={() => setSelectedDate(date.value)}
                                                className={`flex-shrink-0 px-4 py-3 rounded-xl text-sm font-medium transition-all ${selectedDate === date.value
                                                        ? 'bg-yellow-500 text-black'
                                                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                                                    }`}
                                            >
                                                {date.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Time Selection */}
                                {selectedDate && (
                                    <div>
                                        <Label className="text-white mb-3 block">Select Time</Label>
                                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                                            {timeSlots.map((slot) => (
                                                <button
                                                    key={slot}
                                                    onClick={() => setSelectedTime(slot)}
                                                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${selectedTime === slot
                                                            ? 'bg-yellow-500 text-black'
                                                            : 'bg-white/5 text-white/70 hover:bg-white/10'
                                                        }`}
                                                >
                                                    {slot}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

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

                        {/* Step 4: Customer Details */}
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
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Email</Label>
                                                <Input
                                                    type="email"
                                                    value={customerInfo.email}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Phone</Label>
                                                <Input
                                                    value={customerInfo.phone}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            {pickupOption === 'pickup' && (
                                                <div>
                                                    <Label className="text-white">Pickup Address</Label>
                                                    <Textarea
                                                        value={customerInfo.address}
                                                        onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                                                        className="mt-2 bg-white/5 border-white/10 text-white"
                                                        rows={2}
                                                    />
                                                </div>
                                            )}
                                            <div>
                                                <Label className="text-white">Additional Notes</Label>
                                                <Textarea
                                                    value={customerInfo.notes}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, notes: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    rows={2}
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
                                                <span className="text-white/60">Date</span>
                                                <span className="text-white font-medium">{selectedDate && format(new Date(selectedDate), 'MMM d, yyyy')}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Time</span>
                                                <span className="text-white font-medium">{selectedTime}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Option</span>
                                                <span className="text-white font-medium capitalize">{pickupOption}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-white/60">Photos</span>
                                                <span className="text-white font-medium">{photos.length} uploaded</span>
                                            </div>
                                            <div className="border-t border-white/10 pt-4 mt-4">
                                                <div className="flex justify-between">
                                                    <span className="text-white font-bold">Total</span>
                                                    <span className="text-2xl font-bold text-yellow-500">₵{selectedServiceData?.price}</span>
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
                                    >
                                        {createBooking.isPending ? 'Confirming...' : 'Confirm Booking'}
                                    </AnimatedButton>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 5: Confirmation */}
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
                                    <CheckCircle className="w-12 h-12 text-white" />
                                </motion.div>
                                <h2 className="text-3xl font-bold text-white mb-4">Booking Confirmed!</h2>
                                <p className="text-white/60 mb-8 max-w-md mx-auto">
                                    We'll send you a confirmation email with all the details.
                                </p>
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