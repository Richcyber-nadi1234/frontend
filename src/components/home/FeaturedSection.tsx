import React from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, Clock, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import GlassCard from '../ui/GlassCard';

export default function FeaturedSection({ products = [], services = [] }) {
    return (
        <section className="py-20 md:py-32 bg-gradient-to-b from-black to-zinc-950">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {/* Featured Products */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-20"
                >
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <span className="text-yellow-500 font-semibold mb-2 block">TRENDING NOW</span>
                            <h2 className="text-4xl md:text-5xl font-bold text-white">Featured Products</h2>
                        </div>
                        <Link
                            to={createPageUrl('SneakerShop')}
                            className="hidden md:flex items-center gap-2 text-white/70 hover:text-yellow-500 transition-colors"
                        >
                            View All <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.slice(0, 4).map((product, i) => (
                            <GlassCard key={product.id} delay={i * 0.1} glow={product.featured}>
                                <div className="relative aspect-square overflow-hidden rounded-t-2xl">
                                    <img
                                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'}
                                        alt={product.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    {product.original_price > product.price && (
                                        <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                            SALE
                                        </span>
                                    )}
                                </div>
                                <div className="p-5">
                                    <span className="text-yellow-500/80 text-sm font-medium">{product.category}</span>
                                    <h3 className="text-white font-bold text-lg mt-1 mb-2">{product.name}</h3>
                                    <div className="flex items-center gap-1 mb-3">
                                        {[...Array(5)].map((_, j) => (
                                            <Star
                                                key={j}
                                                className={`w-4 h-4 ${j < (product.rating || 4) ? 'text-yellow-500 fill-yellow-500' : 'text-white/20'}`}
                                            />
                                        ))}
                                        <span className="text-white/50 text-sm ml-2">({product.reviews_count || 0})</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-2xl font-bold text-yellow-500">₵{product.price}</span>
                                            {product.original_price > product.price && (
                                                <span className="text-white/40 text-sm line-through ml-2">₵{product.original_price}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </motion.div>

                {/* Featured Services */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <span className="text-yellow-400 font-semibold mb-2 block">BOOK TODAY</span>
                            <h2 className="text-4xl md:text-5xl font-bold text-white">Popular Services</h2>
                        </div>
                        <Link
                            to={createPageUrl('SalonServices')}
                            className="hidden md:flex items-center gap-2 text-white/70 hover:text-yellow-400 transition-colors"
                        >
                            View All <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.slice(0, 3).map((service, i) => (
                            <GlassCard key={service.id} delay={i * 0.1}>
                                <div className="relative h-48 overflow-hidden rounded-t-2xl">
                                    <img
                                        src={service.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400'}
                                        alt={service.name}
                                        className="w-full h-full object-cover"
                                    />
                                    {service.popular && (
                                        <span className="absolute top-4 right-4 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                                            POPULAR
                                        </span>
                                    )}
                                </div>
                                <div className="p-5">
                                    <span className="text-yellow-400/80 text-sm font-medium">{service.category}</span>
                                    <h3 className="text-white font-bold text-xl mt-1 mb-3">{service.name}</h3>
                                    <p className="text-white/60 text-sm mb-4 line-clamp-2">{service.description}</p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <span className="flex items-center gap-1 text-white/60">
                                                <Clock className="w-4 h-4" />
                                                {service.duration} min
                                            </span>
                                            <span className="text-2xl font-bold text-yellow-400">₵{service.price}</span>
                                        </div>
                                        <Link
                                            to={createPageUrl('SalonBooking')}
                                            className="text-yellow-500 font-semibold hover:underline"
                                        >
                                            Book
                                        </Link>
                                    </div>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}