import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import StylistCard from '@/components/salon/StylistCard';

export default function SalonStylists() {
    const [search, setSearch] = useState('');

    const { data: stylists = [], isLoading } = useQuery({
        queryKey: ['salon-stylists'],
        queryFn: () => base44.entities.Staff.filter({ brand: 'afrostyle_salon' }, '-rating', 100),
    });

    const filteredStylists = useMemo(() => {
        let result = [...stylists];

        if (search) {
            const searchLower = search.toLowerCase();
            result = result.filter(
                (s) =>
                    s.name?.toLowerCase().includes(searchLower) ||
                    s.specialties?.some((spec) => spec.toLowerCase().includes(searchLower))
            );
        }

        return result;
    }, [stylists, search]);

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="afrostyle_salon" />

            {/* Hero */}
            <section className="pt-24 pb-12 px-4 sm:px-6 relative overflow-hidden">
                <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-yellow-500/20 rounded-full blur-[100px]" />
                <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-orange-500/20 rounded-full blur-[80px]" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/30 rounded-full px-4 py-2 mb-6">
                            <Users className="w-4 h-4 text-yellow-400" />
                            <span className="text-yellow-300 text-sm font-medium">Expert Team</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            MEET OUR
                            <br />
                            <span className="bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 text-transparent bg-clip-text">
                                STYLISTS
                            </span>
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Our talented team of stylists brings years of experience in African hairstyling and beauty services.
                        </p>
                    </motion.div>

                    {/* Search */}
                    <div className="max-w-md mx-auto mb-12">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                            <Input
                                placeholder="Search stylists or specialties..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Stylists Grid */}
            <section className="px-4 sm:px-6 pb-20">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="h-96 bg-white/5 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    ) : filteredStylists.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-white/60 text-lg">No stylists found matching your search.</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-white/60 mb-6">{filteredStylists.length} stylists available</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredStylists.map((stylist, i) => (
                                    <StylistCard key={stylist.id} stylist={stylist} delay={i * 0.05} />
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