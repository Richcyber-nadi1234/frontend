import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Truck, MapPin, CheckCircle, ArrowLeft, Package, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import PaymentForm from '@/components/checkout/PaymentForm';
import { useCart } from '@/components/cart/CartProvider';
import { toast } from 'sonner';

export default function Checkout() {
    const queryClient = useQueryClient();
    const { cart, clearCart, totalItems, subtotal } = useCart() || {
        cart: { products: [], services: [] },
        clearCart: () => { },
        totalItems: 0,
        subtotal: 0
    };

    const [step, setStep] = useState(1);
    const [user, setUser] = useState(null);
    const [deliveryOption, setDeliveryOption] = useState('delivery');
    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);
    const [orderId, setOrderId] = useState('');

    useEffect(() => {
        const loadUser = async () => {
            try {
                const u = await base44.auth.me();
                setUser(u);
                setCustomerInfo({
                    name: u.full_name || '',
                    email: u.email || '',
                    phone: u.phone || '',
                    address: u.address || ''
                });
            } catch (e) { }
        };
        loadUser();
    }, []);

    const createOrder = useMutation({
        mutationFn: (data) => base44.entities.Order.create(data),
        onSuccess: (result) => {
            setOrderId(result.id);
            setOrderComplete(true);
            clearCart();
            queryClient.invalidateQueries(['my-orders']);
        },
    });

    const createBooking = useMutation({
        mutationFn: (data) => base44.entities.Booking.create(data),
    });

    const deliveryFee = deliveryOption === 'delivery' ? 20 : 0;
    const total = subtotal + deliveryFee;

    const handlePaymentComplete = async (paymentData) => {
        setIsProcessing(true);

        await new Promise(resolve => setTimeout(resolve, 2000));

        // Create order for products
        if (cart.products.length > 0) {
            await createOrder.mutateAsync({
                customer_email: customerInfo.email,
                customer_name: customerInfo.name,
                customer_phone: customerInfo.phone,
                brand: cart.products[0]?.brand || 'sneaker_studio',
                items: cart.products.map(item => ({
                    product_id: item.id,
                    product_name: item.name,
                    quantity: item.quantity,
                    size: item.selectedSize,
                    color: item.selectedColor,
                    price: item.price
                })),
                subtotal: cart.products.reduce((s, p) => s + p.price * p.quantity, 0),
                delivery_fee: deliveryFee,
                total: cart.products.reduce((s, p) => s + p.price * p.quantity, 0) + deliveryFee,
                status: 'confirmed',
                delivery_option: deliveryOption,
                delivery_address: deliveryOption === 'delivery' ? customerInfo.address : '',
                payment_method: paymentData.method,
                payment_status: 'paid'
            });
        }

        // Create bookings for services
        for (const service of cart.services) {
            await createBooking.mutateAsync({
                customer_email: customerInfo.email,
                customer_name: customerInfo.name,
                customer_phone: customerInfo.phone,
                brand: service.brand,
                service_id: service.id,
                service_name: service.name,
                date: new Date().toISOString().split('T')[0],
                time_slot: 'TBD',
                pickup_option: deliveryOption,
                total_price: service.price,
                status: 'pending'
            });
        }

        setIsProcessing(false);
        setOrderComplete(true);
    };

    const canProceed = customerInfo.name && customerInfo.email && customerInfo.phone &&
        (deliveryOption === 'pickup' || customerInfo.address);

    if (totalItems === 0 && !orderComplete) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <Navigation brand="sneaker_studio" />
                <section className="pt-24 pb-20 px-4 sm:px-6">
                    <div className="max-w-2xl mx-auto text-center py-20">
                        <Package className="w-24 h-24 text-white/20 mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
                        <p className="text-white/60 mb-8">Add some items to checkout.</p>
                        <Link to={createPageUrl('SneakerShop')}>
                            <AnimatedButton>
                                <ArrowLeft className="w-5 h-5" />
                                Continue Shopping
                            </AnimatedButton>
                        </Link>
                    </div>
                </section>
                <Footer />
            </div>
        );
    }

    if (orderComplete) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <Navigation brand="sneaker_studio" />
                <section className="pt-24 pb-20 px-4 sm:px-6">
                    <div className="max-w-2xl mx-auto text-center py-12">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring' }}
                            className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-8"
                        >
                            <CheckCircle className="w-12 h-12 text-black" />
                        </motion.div>
                        <h2 className="text-3xl font-bold text-white mb-4">Order Confirmed!</h2>
                        <p className="text-white/60 mb-8">Thank you for your purchase.</p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to={createPageUrl('Profile')}>
                                <AnimatedButton variant="secondary">View Orders</AnimatedButton>
                            </Link>
                            <Link to={createPageUrl('Home')}>
                                <AnimatedButton>Continue Shopping</AnimatedButton>
                            </Link>
                        </div>
                    </div>
                </section>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" cartCount={totalItems} />

            <section className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <Link to={createPageUrl('Cart')} className="flex items-center gap-2 text-white/60 hover:text-yellow-500 mb-4">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Cart
                        </Link>
                        <h1 className="text-4xl font-black text-white">
                            <span className="text-yellow-500">CHECK</span>OUT
                        </h1>
                    </motion.div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        {[1, 2].map((s, i) => (
                            <React.Fragment key={s}>
                                <div className={`flex items-center gap-2 ${step >= s ? 'text-yellow-400' : 'text-white/30'}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= s ? 'bg-yellow-500 text-black' : 'bg-white/10'
                                        }`}>
                                        {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                                    </div>
                                    <span className="hidden sm:block font-medium">{s === 1 ? 'Delivery' : 'Payment'}</span>
                                </div>
                                {i < 1 && (
                                    <div className={`w-20 h-0.5 mx-4 ${step > s ? 'bg-yellow-500' : 'bg-white/10'}`} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {step === 1 && (
                                <GlassCard className="p-6">
                                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                        <Truck className="w-5 h-5 text-yellow-500" />
                                        Delivery Option
                                    </h2>

                                    <RadioGroup value={deliveryOption} onValueChange={setDeliveryOption} className="grid grid-cols-2 gap-4 mb-6">
                                        <label className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all border ${deliveryOption === 'delivery' ? 'bg-yellow-500/10 border-yellow-500' : 'bg-white/5 border-white/10'
                                            }`}>
                                            <RadioGroupItem value="delivery" className="text-yellow-500" />
                                            <Truck className="w-5 h-5 text-yellow-500" />
                                            <div>
                                                <p className="text-white font-medium">Delivery</p>
                                                <p className="text-white/60 text-sm">₵20 delivery fee</p>
                                            </div>
                                        </label>
                                        <label className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all border ${deliveryOption === 'pickup' ? 'bg-yellow-500/10 border-yellow-500' : 'bg-white/5 border-white/10'
                                            }`}>
                                            <RadioGroupItem value="pickup" className="text-yellow-500" />
                                            <MapPin className="w-5 h-5 text-yellow-500" />
                                            <div>
                                                <p className="text-white font-medium">Pickup</p>
                                                <p className="text-white/60 text-sm">Free pickup</p>
                                            </div>
                                        </label>
                                    </RadioGroup>

                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label className="text-white">Full Name</Label>
                                                <Input
                                                    value={customerInfo.name}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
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
                                        {deliveryOption === 'delivery' && (
                                            <div>
                                                <Label className="text-white">Delivery Address</Label>
                                                <Textarea
                                                    value={customerInfo.address}
                                                    onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                                                    className="mt-2 bg-white/5 border-white/10 text-white"
                                                    rows={2}
                                                    placeholder="Enter your full delivery address"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-end mt-6">
                                        <AnimatedButton onClick={() => setStep(2)} disabled={!canProceed}>
                                            Continue to Payment
                                        </AnimatedButton>
                                    </div>
                                </GlassCard>
                            )}

                            {step === 2 && (
                                <GlassCard className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-white">Payment</h2>
                                        <button onClick={() => setStep(1)} className="text-yellow-500 hover:underline text-sm">
                                            Edit Delivery
                                        </button>
                                    </div>

                                    <PaymentForm
                                        total={total}
                                        onPaymentComplete={handlePaymentComplete}
                                        isProcessing={isProcessing}
                                    />
                                </GlassCard>
                            )}
                        </div>

                        {/* Order Summary */}
                        <div>
                            <GlassCard glow className="p-6 sticky top-24">
                                <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>

                                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                                    {cart.products.map((item, i) => (
                                        <div key={i} className="flex gap-3">
                                            <img
                                                src={item.images?.[0] || 'https://via.placeholder.com/60'}
                                                alt={item.name}
                                                className="w-14 h-14 rounded-lg object-cover"
                                            />
                                            <div className="flex-1">
                                                <p className="text-white font-medium text-sm">{item.name}</p>
                                                <p className="text-white/40 text-xs">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="text-yellow-500 font-medium text-sm">₵{(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    ))}
                                    {cart.services.map((service, i) => (
                                        <div key={`svc-${i}`} className="flex gap-3">
                                            <div className="w-14 h-14 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                                                <Sparkles className="w-6 h-6 text-yellow-500" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-white font-medium text-sm">{service.name}</p>
                                                <p className="text-white/40 text-xs">Service</p>
                                            </div>
                                            <p className="text-yellow-500 font-medium text-sm">₵{service.price.toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-3 border-t border-white/10 pt-4">
                                    <div className="flex justify-between text-white/60">
                                        <span>Subtotal</span>
                                        <span>₵{subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-white/60">
                                        <span>Delivery</span>
                                        <span>{deliveryFee > 0 ? `₵${deliveryFee.toFixed(2)}` : 'Free'}</span>
                                    </div>
                                    <div className="flex justify-between pt-3 border-t border-white/10">
                                        <span className="text-white font-bold">Total</span>
                                        <span className="text-2xl font-bold text-yellow-500">₵{total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}