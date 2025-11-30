import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { useCart } from '@/components/cart/CartProvider';

export default function Cart() {
    const { cart, removeProduct, removeService, updateProductQuantity, totalItems, subtotal } = useCart() || {
        cart: { products: [], services: [] },
        removeProduct: () => { },
        removeService: () => { },
        updateProductQuantity: () => { },
        totalItems: 0,
        subtotal: 0
    };

    const deliveryFee = totalItems > 0 ? 20 : 0;
    const total = subtotal + deliveryFee;

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" cartCount={totalItems} />

            <section className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12"
                    >
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                            YOUR <span className="text-yellow-500">CART</span>
                        </h1>
                        <p className="text-white/60">{totalItems} items in your cart</p>
                    </motion.div>

                    {totalItems === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20"
                        >
                            <ShoppingBag className="w-24 h-24 text-white/20 mx-auto mb-6" />
                            <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
                            <p className="text-white/60 mb-8">Looks like you haven't added any items yet.</p>
                            <Link to={createPageUrl('SneakerShop')}>
                                <AnimatedButton>
                                    <ArrowLeft className="w-5 h-5" />
                                    Continue Shopping
                                </AnimatedButton>
                            </Link>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Cart Items */}
                            <div className="lg:col-span-2 space-y-4">
                                {/* Products */}
                                {cart.products.length > 0 && (
                                    <div>
                                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                                            <ShoppingBag className="w-5 h-5 text-yellow-500" />
                                            Products ({cart.products.length})
                                        </h3>
                                        <AnimatePresence>
                                            {cart.products.map((item) => (
                                                <motion.div
                                                    key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, x: -100 }}
                                                    className="mb-4"
                                                >
                                                    <GlassCard className="p-4">
                                                        <div className="flex gap-4">
                                                            <img
                                                                src={item.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100'}
                                                                alt={item.name}
                                                                className="w-24 h-24 object-cover rounded-xl"
                                                            />
                                                            <div className="flex-1">
                                                                <div className="flex justify-between items-start">
                                                                    <div>
                                                                        <h3 className="text-white font-bold text-lg">{item.name}</h3>
                                                                        <p className="text-white/60 text-sm">
                                                                            {item.selectedSize && `Size: ${item.selectedSize}`}
                                                                            {item.selectedColor && ` • Color: ${item.selectedColor}`}
                                                                        </p>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => removeProduct(item.id, item.selectedSize, item.selectedColor)}
                                                                        className="text-white/40 hover:text-red-500 transition-colors"
                                                                    >
                                                                        <Trash2 className="w-5 h-5" />
                                                                    </button>
                                                                </div>

                                                                <div className="flex items-center justify-between mt-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <button
                                                                            onClick={() => updateProductQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                                                                            className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
                                                                        >
                                                                            <Minus className="w-4 h-4" />
                                                                        </button>
                                                                        <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                                                                        <button
                                                                            onClick={() => updateProductQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                                                                            className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
                                                                        >
                                                                            <Plus className="w-4 h-4" />
                                                                        </button>
                                                                    </div>
                                                                    <span className="text-xl font-bold text-yellow-500">
                                                                        ₵{(item.price * item.quantity).toFixed(2)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </GlassCard>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                )}

                                {/* Services */}
                                {cart.services.length > 0 && (
                                    <div>
                                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                                            <Sparkles className="w-5 h-5 text-yellow-500" />
                                            Services ({cart.services.length})
                                        </h3>
                                        <AnimatePresence>
                                            {cart.services.map((service) => (
                                                <motion.div
                                                    key={service.id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, x: -100 }}
                                                    className="mb-4"
                                                >
                                                    <GlassCard className="p-4">
                                                        <div className="flex gap-4">
                                                            <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
                                                                <Sparkles className="w-10 h-10 text-yellow-500" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex justify-between items-start">
                                                                    <div>
                                                                        <h3 className="text-white font-bold text-lg">{service.name}</h3>
                                                                        <p className="text-white/60 text-sm">{service.duration} min • {service.category}</p>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => removeService(service.id)}
                                                                        className="text-white/40 hover:text-red-500 transition-colors"
                                                                    >
                                                                        <Trash2 className="w-5 h-5" />
                                                                    </button>
                                                                </div>
                                                                <div className="flex items-center justify-end mt-4">
                                                                    <span className="text-xl font-bold text-yellow-500">
                                                                        ₵{service.price.toFixed(2)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </GlassCard>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>

                            {/* Order Summary */}
                            <div>
                                <GlassCard glow className="p-6 sticky top-24">
                                    <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>

                                    <div className="space-y-4 mb-6">
                                        {cart.products.length > 0 && (
                                            <div className="flex justify-between text-white/60">
                                                <span>Products ({cart.products.reduce((s, p) => s + p.quantity, 0)})</span>
                                                <span>₵{cart.products.reduce((s, p) => s + p.price * p.quantity, 0).toFixed(2)}</span>
                                            </div>
                                        )}
                                        {cart.services.length > 0 && (
                                            <div className="flex justify-between text-white/60">
                                                <span>Services ({cart.services.length})</span>
                                                <span>₵{cart.services.reduce((s, svc) => s + svc.price, 0).toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-white/60">
                                            <span>Delivery</span>
                                            <span>₵{deliveryFee.toFixed(2)}</span>
                                        </div>
                                        <div className="border-t border-white/10 pt-4">
                                            <div className="flex justify-between">
                                                <span className="text-white font-bold">Total</span>
                                                <span className="text-2xl font-bold text-yellow-500">₵{total.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Link to={createPageUrl('Checkout')}>
                                        <AnimatedButton className="w-full">
                                            Proceed to Checkout
                                            <ArrowRight className="w-5 h-5" />
                                        </AnimatedButton>
                                    </Link>

                                    <Link
                                        to={createPageUrl('SneakerShop')}
                                        className="block text-center text-white/60 hover:text-yellow-500 mt-4 transition-colors"
                                    >
                                        Continue Shopping
                                    </Link>
                                </GlassCard>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <Footer />
        </div>
    );
}