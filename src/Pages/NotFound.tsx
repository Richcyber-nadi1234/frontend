import React from 'react';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AnimatedButton from '@/components/ui/AnimatedButton';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
            <div className="text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-8"
                >
                    <span className="text-[150px] md:text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500 leading-none">
                        404
                    </span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl md:text-4xl font-bold text-white mb-4"
                >
                    Page Not Found
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-white/60 text-lg mb-8 max-w-md mx-auto"
                >
                    The page you're looking for doesn't exist or has been moved.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                    <Link to={createPageUrl('Home')}>
                        <AnimatedButton>
                            <Home className="w-5 h-5 mr-2" />
                            Go Home
                        </AnimatedButton>
                    </Link>
                    <Link to={createPageUrl('SneakerShop')}>
                        <AnimatedButton variant="secondary">
                            <Search className="w-5 h-5 mr-2" />
                            Browse Shop
                        </AnimatedButton>
                    </Link>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-12 grid grid-cols-3 gap-4 max-w-md mx-auto"
                >
                    <Link to={createPageUrl('SneakerShop')} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                        <span className="text-2xl mb-2 block">👟</span>
                        <span className="text-white/60 text-sm">Sneakers</span>
                    </Link>
                    <Link to={createPageUrl('SalonServices')} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                        <span className="text-2xl mb-2 block">💇</span>
                        <span className="text-white/60 text-sm">Salon</span>
                    </Link>
                    <Link to={createPageUrl('UrbanwearShop')} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                        <span className="text-2xl mb-2 block">👕</span>
                        <span className="text-white/60 text-sm">Fashion</span>
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}