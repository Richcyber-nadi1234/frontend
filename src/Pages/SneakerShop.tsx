import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Grid3X3, LayoutList, ShoppingBag, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import ProductCard from '@/components/shop/ProductCard';
import ProductFilters from '@/components/shop/ProductFilters';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { useCart } from '@/components/cart/CartProvider';
import { toast } from 'sonner';
import RecommendationEngine from '@/components/shop/RecommendationEngine';

export default function SneakerShop() {
    const { addProduct, addService, totalItems } = useCart() || { addProduct: () => { }, addService: () => { }, totalItems: 0 };
    const [activeMode, setActiveMode] = useState('buy');
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({});
    const [sortBy, setSortBy] = useState('-created_date');
    const [viewMode, setViewMode] = useState('grid');
    const [filtersOpen, setFiltersOpen] = useState(false);

    const { data: products = [], isLoading: productsLoading } = useQuery({
        queryKey: ['sneaker-products'],
        queryFn: () => base44.entities.Product.filter({ brand: 'sneaker_studio' }, sortBy, 100),
    });

    const { data: services = [], isLoading: servicesLoading } = useQuery({
        queryKey: ['sneaker-services'],
        queryFn: () => base44.entities.Service.filter({ brand: 'sneaker_studio' }, '-popular', 100),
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

        // On Sale filter
        if (filters.onSale) {
            result = result.filter((p) => p.original_price && p.original_price > p.price);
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

        // Brand filter
        if (filters.brands?.length) {
            result = result.filter((p) => filters.brands.includes(p.sneaker_brand));
        }

        // Color filter
        if (filters.colors?.length) {
            result = result.filter((p) => p.colors?.some((c) => filters.colors.includes(c)));
        }

        // Material filter
        if (filters.materials?.length) {
            result = result.filter((p) => filters.materials.includes(p.material));
        }

        if (filters.sizes?.length) {
            result = result.filter((p) => p.sizes?.some((s) => filters.sizes.includes(s)));
        }

        if (filters.conditions?.length) {
            result = result.filter((p) => filters.conditions.includes(p.condition));
        }

        result.sort((a, b) => {
            if (sortBy === '-created_date') return new Date(b.created_date) - new Date(a.created_date);
            if (sortBy === 'price') return a.price - b.price;
            if (sortBy === '-price') return b.price - a.price;
            if (sortBy === '-rating') return (b.rating || 0) - (a.rating || 0);
            if (sortBy === '-popularity') return (b.reviews_count || 0) - (a.reviews_count || 0);
            return 0;
        });

        return result;
    }, [products, search, filters, sortBy]);

    const addToCart = (product) => {
        addProduct(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
        toast.success('Added to cart');
    };

    const addServiceToCart = (service) => {
        addService(service);
        toast.success('Service added to cart');
    };

    const isLoading = activeMode === 'buy' ? productsLoading : servicesLoading;

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" cartCount={totalItems} />

            {/* Hero */}
            <section className="pt-24 pb-8 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            <span className="text-yellow-500">SNEAKER</span> STUDIO
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Buy premium sneakers or get your kicks professionally cleaned.
                        </p>
                    </motion.div>

                    {/* Mode Toggle */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-white/5 p-2 rounded-2xl flex gap-2">
                            <button
                                onClick={() => setActiveMode('buy')}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${activeMode === 'buy'
                                        ? 'bg-yellow-500 text-black'
                                        : 'text-white/60 hover:text-white hover:bg-white/10'
                                    }`}
                            >
                                <ShoppingBag className="w-5 h-5" />
                                Buy Sneakers
                            </button>
                            <button
                                onClick={() => setActiveMode('clean')}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${activeMode === 'clean'
                                        ? 'bg-yellow-500 text-black'
                                        : 'text-white/60 hover:text-white hover:bg-white/10'
                                    }`}
                            >
                                <Sparkles className="w-5 h-5" />
                                Clean Sneakers
                            </button>
                        </div>
                    </div>

                    {/* Search & Controls - Only for Buy mode */}
                    {activeMode === 'buy' && (
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                <Input
                                    placeholder="Search sneakers..."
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
                                        <SelectItem value="-popularity">Most Popular</SelectItem>
                                        <SelectItem value="price">Price: Low to High</SelectItem>
                                        <SelectItem value="-price">Price: High to Low</SelectItem>
                                        <SelectItem value="-rating">Top Rated</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-xl p-1">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-yellow-500 text-black' : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        <Grid3X3 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-yellow-500 text-black' : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        <LayoutList className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Main Content */}
            <section className="px-4 sm:px-6 pb-20">
                <div className="max-w-7xl mx-auto">
                    {activeMode === 'buy' ? (
                        <div className="flex gap-8">
                            {/* Filters Sidebar */}
                            <div className="hidden lg:block w-64 flex-shrink-0">
                                <ProductFilters
                                    filters={filters}
                                    setFilters={setFilters}
                                    categories={categories}
                                    products={products}
                                    brand="sneaker_studio"
                                    isOpen={true}
                                />
                            </div>

                            {/* Mobile Filters */}
                            <ProductFilters
                                filters={filters}
                                setFilters={setFilters}
                                categories={categories}
                                products={products}
                                brand="sneaker_studio"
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
                                            brand="sneaker_studio"
                                            onAddToCart={addToCart}
                                        />
                                    </>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* Cleaning Services */
                        <div>
                            <div className="text-center mb-12">
                                <h2 className="text-3xl font-bold text-white mb-4">Cleaning Services</h2>
                                <p className="text-white/60 max-w-2xl mx-auto">
                                    Get your sneakers professionally cleaned. Choose delivery or pickup options.
                                </p>
                            </div>

                            {servicesLoading ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {services.map((service, i) => (
                                        <motion.div
                                            key={service.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
                                        >
                                            <div className="flex flex-col md:flex-row">
                                                <div className="w-full md:w-1/3 h-48 md:h-auto relative">
                                                    <img
                                                        src={service.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'}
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
                                                                <Sparkles className="w-4 h-4 text-yellow-500" />
                                                                {service.duration} min turnaround
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-3xl font-bold text-yellow-500">₵{service.price}</span>
                                                        <div className="flex gap-2">
                                                            <AnimatedButton variant="secondary" onClick={() => addServiceToCart(service)}>
                                                                Add to Cart
                                                            </AnimatedButton>
                                                            <Link to={createPageUrl(`SneakerBooking?service=${service.id}`)}>
                                                                <AnimatedButton>
                                                                    Book Now
                                                                </AnimatedButton>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {/* Delivery/Pickup Info */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="mt-16 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-8"
                            >
                                <h3 className="text-2xl font-bold text-white text-center mb-8">How It Works</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                                            <span className="text-2xl font-black text-yellow-500">1</span>
                                        </div>
                                        <h4 className="text-white font-bold mb-2">Book Service</h4>
                                        <p className="text-white/60 text-sm">Select your cleaning service and schedule a time</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                                            <span className="text-2xl font-black text-yellow-500">2</span>
                                        </div>
                                        <h4 className="text-white font-bold mb-2">Delivery or Drop-off</h4>
                                        <p className="text-white/60 text-sm">Send via delivery or drop off at our studio</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                                            <span className="text-2xl font-black text-yellow-500">3</span>
                                        </div>
                                        <h4 className="text-white font-bold mb-2">Fresh Kicks</h4>
                                        <p className="text-white/60 text-sm">Get your sneakers back looking brand new</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </div>
            </section>

            <Footer />
        </div>
    );
}