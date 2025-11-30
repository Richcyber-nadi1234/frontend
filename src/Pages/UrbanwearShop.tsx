import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Grid3X3, LayoutList } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import ProductCard from '@/components/shop/ProductCard';
import ProductFilters from '@/components/shop/ProductFilters';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { useCart } from '@/components/cart/CartProvider';
import { toast } from 'sonner';
import RecommendationEngine from '@/components/shop/RecommendationEngine';

export default function UrbanwearShop() {
    const { addProduct, totalItems } = useCart() || { addProduct: () => { }, totalItems: 0 };
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({});
    const [sortBy, setSortBy] = useState('-created_date');
    const [viewMode, setViewMode] = useState('grid');

    const { data: products = [], isLoading } = useQuery({
        queryKey: ['urbanwear-products'],
        queryFn: () => base44.entities.Product.filter({ brand: 'urbanwear' }, sortBy, 100),
    });

    const categories = useMemo(() => {
        const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
        return cats;
    }, [products]);

    const filteredProducts = useMemo(() => {
        let result = [...products];

        if (search) {
            const searchLower = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name?.toLowerCase().includes(searchLower) ||
                    p.description?.toLowerCase().includes(searchLower)
            );
        }

        if (filters.minPrice) {
            result = result.filter((p) => p.price >= filters.minPrice);
        }
        if (filters.maxPrice) {
            result = result.filter((p) => p.price <= filters.maxPrice);
        }

        if (filters.categories?.length) {
            result = result.filter((p) => filters.categories.includes(p.category));
        }

        if (filters.sizes?.length) {
            result = result.filter((p) => p.sizes?.some((s) => filters.sizes.includes(s)));
        }

        result.sort((a, b) => {
            if (sortBy === '-created_date') return new Date(b.created_date) - new Date(a.created_date);
            if (sortBy === 'price') return a.price - b.price;
            if (sortBy === '-price') return b.price - a.price;
            if (sortBy === '-rating') return (b.rating || 0) - (a.rating || 0);
            return 0;
        });

        return result;
    }, [products, search, filters, sortBy]);

    const [filtersOpen, setFiltersOpen] = useState(false);

    const addToCart = (product) => {
        addProduct(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
        toast.success('Added to cart');
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="urbanwear" cartCount={totalItems} />

            {/* Hero */}
            <section className="pt-24 pb-12 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            <span className="text-blue-400">URBAN</span>WEAR
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Contemporary African fashion meets modern streetwear.
                        </p>
                    </motion.div>

                    {/* Search & Controls */}
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                            <Input
                                placeholder="Search clothing..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <AnimatedButton
                                variant="secondary"
                                className="lg:hidden"
                                onClick={() => setFiltersOpen(true)}
                            >
                                <SlidersHorizontal className="w-5 h-5" />
                                Filters
                            </AnimatedButton>

                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-48 bg-white/5 border-white/10 text-white">
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent className="bg-zinc-900 border-white/10">
                                    <SelectItem value="-created_date">Newest</SelectItem>
                                    <SelectItem value="price">Price: Low to High</SelectItem>
                                    <SelectItem value="-price">Price: High to Low</SelectItem>
                                    <SelectItem value="-rating">Top Rated</SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-xl p-1">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    <Grid3X3 className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    <LayoutList className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="px-4 sm:px-6 pb-20">
                <div className="max-w-7xl mx-auto">
                    <div className="flex gap-8">
                        {/* Filters Sidebar */}
                        <div className="hidden lg:block w-64 flex-shrink-0">
                            <ProductFilters
                                filters={filters}
                                setFilters={setFilters}
                                categories={categories}
                                brand="urbanwear"
                                isOpen={true}
                            />
                        </div>

                        {/* Mobile Filters */}
                        <ProductFilters
                            filters={filters}
                            setFilters={setFilters}
                            categories={categories}
                            brand="urbanwear"
                            isOpen={filtersOpen}
                            onClose={() => setFiltersOpen(false)}
                        />

                        {/* Products Grid */}
                        <div className="flex-1">
                            {isLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse" />
                                    ))}
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                <div className="text-center py-20">
                                    <p className="text-white/60 text-lg">No products found matching your criteria.</p>
                                    <AnimatedButton
                                        variant="outline"
                                        className="mt-4"
                                        onClick={() => {
                                            setFilters({});
                                            setSearch('');
                                        }}
                                    >
                                        Clear Filters
                                    </AnimatedButton>
                                </div>
                            ) : (
                                <>
                                    <p className="text-white/60 mb-6">{filteredProducts.length} products found</p>
                                    <div
                                        className={`grid gap-6 ${viewMode === 'grid'
                                                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                                : 'grid-cols-1'
                                            }`}
                                    >
                                        {filteredProducts.map((product, i) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                                onAddToCart={addToCart}
                                                delay={i * 0.05}
                                            />
                                        ))}
                                    </div>

                                    <RecommendationEngine
                                        brand="urbanwear"
                                        onAddToCart={addToCart}
                                    />
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}