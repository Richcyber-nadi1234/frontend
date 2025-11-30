import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Scissors } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import ServiceCard from '@/components/salon/ServiceCard';

export default function SalonServices() {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');

    const { data: services = [], isLoading } = useQuery({
        queryKey: ['salon-services'],
        queryFn: () => base44.entities.Service.filter({ brand: 'afrostyle_salon' }, '-created_date', 100),
    });

    const categories = useMemo(() => {
        const cats = [...new Set(services.map((s) => s.category).filter(Boolean))];
        return ['all', ...cats];
    }, [services]);

    const filteredServices = useMemo(() => {
        let result = [...services];

        if (search) {
            const searchLower = search.toLowerCase();
            result = result.filter(
                (s) =>
                    s.name?.toLowerCase().includes(searchLower) ||
                    s.description?.toLowerCase().includes(searchLower)
            );
        }

        if (activeCategory !== 'all') {
            result = result.filter((s) => s.category === activeCategory);
        }

        return result;
    }, [services, search, activeCategory]);

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="afrostyle_salon" />

            {/* Hero */}
            <section className="pt-24 pb-12 px-4 sm:px-6 relative overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-yellow-500/20 rounded-full blur-[100px]" />
                <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-orange-500/20 rounded-full blur-[80px]" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/30 rounded-full px-4 py-2 mb-6">
                            <Scissors className="w-4 h-4 text-yellow-400" />
                            <span className="text-yellow-300 text-sm font-medium">African-Inspired Beauty</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            <span className="text-yellow-400">AFRO</span>STYLE
                            <br />
                            <span className="bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 text-transparent bg-clip-text">
                                SERVICES
                            </span>
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Experience authentic African hairstyling, manicures, and pedicures with our skilled stylists.
                        </p>
                    </motion.div>

                    {/* Search */}
                    <div className="max-w-md mx-auto mb-8">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                            <Input
                                placeholder="Search services..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                            />
                        </div>
                    </div>

                    {/* Category Tabs */}
                    <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full mb-12">
                        <TabsList className="bg-white/5 p-1 rounded-xl flex flex-wrap justify-center gap-1">
                            {categories.map((cat) => (
                                <TabsTrigger
                                    key={cat}
                                    value={cat}
                                    className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 capitalize rounded-lg px-4 py-2"
                                >
                                    {cat === 'all' ? 'All Services' : cat.replace(/_/g, ' ')}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </section>

            {/* Services Grid */}
            <section className="px-4 sm:px-6 pb-20">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-80 bg-white/5 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    ) : filteredServices.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-white/60 text-lg">No services found matching your search.</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-white/60 mb-6">{filteredServices.length} services available</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredServices.map((service, i) => (
                                    <ServiceCard key={service.id} service={service} delay={i * 0.05} />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </section>

            <Footer />
        </div>
    );
}