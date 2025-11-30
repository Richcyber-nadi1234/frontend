import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import HeroSection from '@/components/home/HeroSection';
import FeaturedSection from '@/components/home/FeaturedSection';
import StatsSection from '@/components/home/StatsSection';
import { useCart } from '@/components/cart/CartProvider';

export default function Home() {
    const { totalItems } = useCart() || { totalItems: 0 };

    const { data: products = [] } = useQuery({
        queryKey: ['featured-products'],
        queryFn: () => base44.entities.Product.filter({ featured: true }, '-created_date', 8),
    });

    const { data: services = [] } = useQuery({
        queryKey: ['popular-services'],
        queryFn: () => base44.entities.Service.filter({ popular: true }, '-created_date', 6),
    });

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" cartCount={totalItems} />
            <HeroSection />
            <FeaturedSection products={products} services={services} />
            <StatsSection />
            <Footer />
        </div>
    );
}