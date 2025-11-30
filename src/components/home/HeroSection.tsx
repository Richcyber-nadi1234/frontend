import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Scissors, Shirt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AnimatedButton from '../ui/AnimatedButton';

const slides = [
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/e745fdcb6_peri-stojnic-r3rbIwZ9DJc-unsplash.jpg' },
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/638b947ea_warren-jones-LFlVuWLjYEo-unsplash.jpg' },
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/5c70cf341_xavier-teo-SxAXphIPWeg-unsplash.jpg' },
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/30e390042_nasa-Q1p7bh3SHj8-unsplash.jpg' },
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/15333feaa_visax-FpkeKQlgJtI-unsplash.jpg' },
    { image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/692b3e613eb28cbd825b7f3a/915c4be97_visax-RMukvw_Gc0k-unsplash.jpg' }
];

export default function HeroSection() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Slideshow Background */}
            <div className="absolute inset-0">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={current}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: 'easeInOut' }}
                        className="absolute inset-0"
                    >
                        <img
                            src={slides[current].image}
                            alt=""
                            className="w-full h-full object-cover"
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-zinc-950" />

                {/* Animated particles */}
                <div className="absolute inset-0 opacity-30">
                    {[...Array(30)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-yellow-500 rounded-full"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                            }}
                            animate={{
                                opacity: [0.2, 1, 0.2],
                                scale: [1, 1.5, 1],
                            }}
                            transition={{
                                duration: 2 + Math.random() * 3,
                                repeat: Infinity,
                                delay: Math.random() * 2,
                            }}
                        />
                    ))}
                </div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20">
                <div className="text-center">
                    {/* Main Heading */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight">
                            <span className="text-yellow-500">RESH</span> BUSINESS
                            <br />
                            <span className="bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-transparent bg-clip-text">
                                CENTER
                            </span>
                        </h1>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-xl md:text-2xl text-white/70 max-w-3xl mx-auto mb-12"
                    >
                        Three premium brands. One exceptional experience.
                        <br className="hidden md:block" />
                        Sneakers. Style. Fashion.
                    </motion.p>

                    {/* Brand Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12"
                    >
                        {/* Sneaker Studio */}
                        <Link to={createPageUrl('SneakerShop')}>
                            <motion.div
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden cursor-pointer"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="relative z-10">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mb-6 mx-auto">
                                        <Sparkles className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">Sneaker Studio</h3>
                                    <p className="text-white/60 mb-4">Premium sneaker cleaning & sales</p>
                                    <span className="text-yellow-500 font-semibold flex items-center justify-center gap-2">
                                        Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                                    </span>
                                </div>
                            </motion.div>
                        </Link>

                        {/* AfroStyle Salon */}
                        <Link to={createPageUrl('SalonServices')}>
                            <motion.div
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden cursor-pointer"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="relative z-10">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6 mx-auto">
                                        <Scissors className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">AfroStyle Salon</h3>
                                    <p className="text-white/60 mb-4">African-inspired hair styling</p>
                                    <span className="text-purple-400 font-semibold flex items-center justify-center gap-2">
                                        Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                                    </span>
                                </div>
                            </motion.div>
                        </Link>

                        {/* UrbanWear */}
                        <Link to={createPageUrl('UrbanwearShop')}>
                            <motion.div
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden cursor-pointer"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="relative z-10">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-6 mx-auto">
                                        <Shirt className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">UrbanWear</h3>
                                    <p className="text-white/60 mb-4">Contemporary fashion boutique</p>
                                    <span className="text-blue-400 font-semibold flex items-center justify-center gap-2">
                                        Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                                    </span>
                                </div>
                            </motion.div>
                        </Link>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <Link to={createPageUrl('SneakerShop')}>
                            <AnimatedButton size="lg">
                                Start Shopping
                                <ArrowRight className="w-5 h-5" />
                            </AnimatedButton>
                        </Link>
                        <Link to={createPageUrl('SalonBooking')}>
                            <AnimatedButton variant="secondary" size="lg">
                                Book Appointment
                            </AnimatedButton>
                        </Link>
                    </motion.div>
                </div>
            </div>

            {/* Slide Indicators */}
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrent(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-yellow-500' : 'w-1.5 bg-white/30'
                            }`}
                    />
                ))}
            </div>

            {/* Scroll Indicator */}
            <motion.div
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
                    <motion.div
                        className="w-1.5 h-1.5 bg-yellow-500 rounded-full"
                        animate={{ y: [0, 12, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                </div>
            </motion.div>
        </section>
    );
}