import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Sparkles, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';

export default function SneakerServices() {
    const { data: services = [], isLoading } = useQuery({
        queryKey: ['sneaker-services'],
        queryFn: () => base44.entities.Service.filter({ brand: 'sneaker_studio' }, '-popular', 100),
    });

    const serviceImages = {
        'standard_clean': 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400',
        'deep_clean': 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=400',
        'repaint': 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400',
        'sole_restoration': 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=400',
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" />

            {/* Hero */}
            <section className="pt-24 pb-12 px-4 sm:px-6 relative overflow-hidden">
                <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-yellow-500/20 rounded-full blur-[100px]" />
                <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-orange-500/20 rounded-full blur-[80px]" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/30 rounded-full px-4 py-2 mb-6">
                            <Sparkles className="w-4 h-4 text-yellow-400" />
                            <span className="text-yellow-300 text-sm font-medium">Premium Care</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            SNEAKER
                            <br />
                            <span className="text-yellow-500">CLEANING SERVICES</span>
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Give your sneakers the premium treatment they deserve. From deep cleaning to full restoration.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Services Grid */}
            <section className="px-4 sm:px-6 pb-20">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-80 bg-white/5 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {services.map((service, i) => (
                                <GlassCard key={service.id} delay={i * 0.1} glow={service.popular} className="overflow-hidden">
                                    <div className="flex flex-col md:flex-row">
                                        <div className="w-full md:w-1/2 h-48 md:h-auto relative">
                                            <img
                                                src={service.image || serviceImages[service.category] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'}
                                                alt={service.name}
                                                className="w-full h-full object-cover"
                                            />
                                            {service.popular && (
                                                <span className="absolute top-4 left-4 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                                                    POPULAR
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 p-6 flex flex-col justify-between">
                                            <div>
                                                <span className="text-yellow-500/80 text-sm font-medium capitalize">
                                                    {service.category?.replace(/_/g, ' ')}
                                                </span>
                                                <h3 className="text-white font-bold text-2xl mt-1 mb-3">{service.name}</h3>
                                                <p className="text-white/60 text-sm mb-4">{service.description}</p>
                                                <div className="flex items-center gap-4 mb-6">
                                                    <span className="flex items-center gap-2 text-white/60">
                                                        <Clock className="w-4 h-4 text-yellow-500" />
                                                        {service.duration} min turnaround
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-3xl font-bold text-yellow-500">₵{service.price}</span>
                                                <Link to={createPageUrl(`SneakerBooking?service=${service.id}`)}>
                                                    <AnimatedButton>
                                                        Book Now
                                                        <ArrowRight className="w-4 h-4" />
                                                    </AnimatedButton>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </GlassCard>
                            ))}
                        </div>
                    )}

                    {/* How it Works */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mt-20"
                    >
                        <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { step: '01', title: 'Book Online', desc: 'Select your service and preferred time slot' },
                                { step: '02', title: 'Drop Off', desc: 'Bring your sneakers to our studio or choose pickup' },
                                { step: '03', title: 'Expert Care', desc: 'Our specialists work their magic on your kicks' },
                                { step: '04', title: 'Collect', desc: 'Pick up your fresh, restored sneakers' },
                            ].map((item, i) => (
                                <GlassCard key={i} delay={i * 0.1} className="p-6 text-center">
                                    <div className="text-4xl font-black text-yellow-500 mb-4">{item.step}</div>
                                    <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                                    <p className="text-white/60 text-sm">{item.desc}</p>
                                </GlassCard>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
}