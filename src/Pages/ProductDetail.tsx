import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingCart, Heart, Truck, Shield, RefreshCw, ChevronLeft, ChevronRight, ZoomIn, X, Check } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import WishlistButton from '@/components/shop/WishlistButton';
import RecommendationEngine from '@/components/shop/RecommendationEngine';
import ProductReviews from '@/components/product/ProductReviews';
import { useCart } from '@/components/cart/CartProvider';
import { toast } from 'sonner';

export default function ProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    const { addProduct, totalItems } = useCart() || { addProduct: () => { }, totalItems: 0 };
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [currentImage, setCurrentImage] = useState(0);
    const [zoomOpen, setZoomOpen] = useState(false);
    const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

    const { data: product, isLoading } = useQuery({
        queryKey: ['product', productId],
        queryFn: async () => {
            const products = await base44.entities.Product.filter({ id: productId });
            return products[0];
        },
        enabled: !!productId,
    });

    const { data: reviews = [] } = useQuery({
        queryKey: ['product-reviews', productId],
        queryFn: () => base44.entities.Review.filter({ reference_id: productId, type: 'product' }, '-created_date', 50),
        enabled: !!productId,
    });

    useEffect(() => {
        if (product?.sizes?.length) setSelectedSize(product.sizes[0]);
        if (product?.colors?.length) setSelectedColor(product.colors[0]);
    }, [product]);

    const handleAddToCart = () => {
        if (!selectedSize && product?.sizes?.length) {
            toast.error('Please select a size');
            return;
        }
        addProduct(product, quantity, selectedSize, selectedColor);
        toast.success('Added to cart!');
    };

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setZoomPosition({ x, y });
    };

    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : product?.rating || 0;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <Navigation cartCount={totalItems} />
                <div className="pt-32 text-center">
                    <h1 className="text-2xl text-white">Product not found</h1>
                </div>
            </div>
        );
    }

    const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'];

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand={product.brand} cartCount={totalItems} />

            <main className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Image Gallery */}
                        <div>
                            <div
                                className="relative aspect-square bg-zinc-900 rounded-2xl overflow-hidden cursor-zoom-in group"
                                onClick={() => setZoomOpen(true)}
                                onMouseMove={handleMouseMove}
                            >
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={currentImage}
                                        src={images[currentImage]}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    />
                                </AnimatePresence>

                                {/* Zoom indicator */}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ZoomIn className="w-12 h-12 text-white" />
                                </div>

                                {/* Navigation arrows */}
                                {images.length > 1 && (
                                    <>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1)); }}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
                                        >
                                            <ChevronLeft className="w-6 h-6" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1)); }}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
                                        >
                                            <ChevronRight className="w-6 h-6" />
                                        </button>
                                    </>
                                )}

                                {/* Badges */}
                                <div className="absolute top-4 left-4 flex flex-col gap-2">
                                    {product.original_price > product.price && (
                                        <Badge className="bg-red-500 text-white">
                                            -{Math.round((1 - product.price / product.original_price) * 100)}% OFF
                                        </Badge>
                                    )}
                                    {product.condition !== 'new' && (
                                        <Badge className="bg-blue-500 text-white uppercase">{product.condition}</Badge>
                                    )}
                                </div>

                                <div className="absolute top-4 right-4">
                                    <WishlistButton product={product} size="large" />
                                </div>
                            </div>

                            {/* Thumbnails */}
                            {images.length > 1 && (
                                <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                                    {images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentImage(i)}
                                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${currentImage === i ? 'border-yellow-500' : 'border-transparent opacity-60 hover:opacity-100'
                                                }`}
                                        >
                                            <img src={img} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div>
                            <p className="text-yellow-500 font-medium mb-2">{product.sneaker_brand || product.category}</p>
                            <h1 className="text-4xl font-bold text-white mb-4">{product.name}</h1>

                            {/* Rating */}
                            <div className="flex items-center gap-2 mb-6">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < Math.round(avgRating) ? 'text-yellow-500 fill-yellow-500' : 'text-white/20'}`} />
                                    ))}
                                </div>
                                <span className="text-white font-medium">{avgRating}</span>
                                <span className="text-white/60">({reviews.length} reviews)</span>
                            </div>

                            {/* Price */}
                            <div className="flex items-baseline gap-4 mb-8">
                                <span className="text-4xl font-bold text-yellow-500">₵{product.price}</span>
                                {product.original_price > product.price && (
                                    <span className="text-xl text-white/40 line-through">₵{product.original_price}</span>
                                )}
                            </div>

                            <p className="text-white/70 mb-8">{product.description}</p>

                            {/* Size Selection */}
                            {product.sizes?.length > 0 && (
                                <div className="mb-6">
                                    <label className="text-white font-medium block mb-3">Size</label>
                                    <div className="flex flex-wrap gap-2">
                                        {product.sizes.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${selectedSize === size
                                                        ? 'border-yellow-500 bg-yellow-500/20 text-yellow-500'
                                                        : 'border-white/20 text-white/70 hover:border-white/40'
                                                    }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Color Selection */}
                            {product.colors?.length > 0 && (
                                <div className="mb-6">
                                    <label className="text-white font-medium block mb-3">Color: {selectedColor}</label>
                                    <div className="flex flex-wrap gap-2">
                                        {product.colors.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => setSelectedColor(color)}
                                                className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${selectedColor === color
                                                        ? 'border-yellow-500 bg-yellow-500/20 text-yellow-500'
                                                        : 'border-white/20 text-white/70 hover:border-white/40'
                                                    }`}
                                            >
                                                {color}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Quantity */}
                            <div className="mb-8">
                                <label className="text-white font-medium block mb-3">Quantity</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 rounded-lg bg-white/10 text-white hover:bg-white/20"
                                    >
                                        -
                                    </button>
                                    <span className="text-white font-bold text-xl w-8 text-center">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                                        className="w-10 h-10 rounded-lg bg-white/10 text-white hover:bg-white/20"
                                    >
                                        +
                                    </button>
                                    {product.stock <= 5 && product.stock > 0 && (
                                        <span className="text-red-400 text-sm">Only {product.stock} left!</span>
                                    )}
                                </div>
                            </div>

                            {/* Add to Cart */}
                            <div className="flex gap-4 mb-8">
                                <AnimatedButton onClick={handleAddToCart} className="flex-1" disabled={product.stock === 0}>
                                    <ShoppingCart className="w-5 h-5" />
                                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                </AnimatedButton>
                            </div>

                            {/* Features */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="flex items-center gap-2 text-white/60">
                                    <Truck className="w-5 h-5 text-yellow-500" />
                                    <span className="text-sm">Free Delivery</span>
                                </div>
                                <div className="flex items-center gap-2 text-white/60">
                                    <Shield className="w-5 h-5 text-yellow-500" />
                                    <span className="text-sm">Authentic</span>
                                </div>
                                <div className="flex items-center gap-2 text-white/60">
                                    <RefreshCw className="w-5 h-5 text-yellow-500" />
                                    <span className="text-sm">Easy Returns</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs Section */}
                    <div className="mt-16">
                        <Tabs defaultValue="specs" className="w-full">
                            <TabsList className="bg-white/5 p-1 rounded-xl mb-8">
                                <TabsTrigger value="specs" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-6 py-2">
                                    Specifications
                                </TabsTrigger>
                                <TabsTrigger value="reviews" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-6 py-2">
                                    Reviews ({reviews.length})
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="specs">
                                <GlassCard className="p-6">
                                    <h3 className="text-xl font-bold text-white mb-6">Product Specifications</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            {product.sneaker_brand && (
                                                <div className="flex justify-between py-3 border-b border-white/10">
                                                    <span className="text-white/60">Brand</span>
                                                    <span className="text-white font-medium">{product.sneaker_brand}</span>
                                                </div>
                                            )}
                                            {product.material && (
                                                <div className="flex justify-between py-3 border-b border-white/10">
                                                    <span className="text-white/60">Material</span>
                                                    <span className="text-white font-medium">{product.material}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between py-3 border-b border-white/10">
                                                <span className="text-white/60">Condition</span>
                                                <span className="text-white font-medium capitalize">{product.condition}</span>
                                            </div>
                                            <div className="flex justify-between py-3 border-b border-white/10">
                                                <span className="text-white/60">Category</span>
                                                <span className="text-white font-medium">{product.category}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            {product.sizes?.length > 0 && (
                                                <div className="flex justify-between py-3 border-b border-white/10">
                                                    <span className="text-white/60">Available Sizes</span>
                                                    <span className="text-white font-medium">{product.sizes.join(', ')}</span>
                                                </div>
                                            )}
                                            {product.colors?.length > 0 && (
                                                <div className="flex justify-between py-3 border-b border-white/10">
                                                    <span className="text-white/60">Available Colors</span>
                                                    <span className="text-white font-medium">{product.colors.join(', ')}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between py-3 border-b border-white/10">
                                                <span className="text-white/60">In Stock</span>
                                                <span className={`font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                    {product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </GlassCard>
                            </TabsContent>

                            <TabsContent value="reviews">
                                <ProductReviews productId={productId} reviews={reviews} avgRating={avgRating} />
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Recommendations */}
                    <RecommendationEngine
                        brand={product.brand}
                        currentProductId={productId}
                        onAddToCart={(p) => { addProduct(p, 1, '', ''); toast.success('Added to cart'); }}
                    />
                </div>
            </main>

            {/* Zoom Modal */}
            <AnimatePresence>
                {zoomOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
                        onClick={() => setZoomOpen(false)}
                    >
                        <button className="absolute top-6 right-6 text-white hover:text-yellow-500">
                            <X className="w-8 h-8" />
                        </button>
                        <div
                            className="relative w-full max-w-4xl aspect-square overflow-hidden cursor-crosshair"
                            onMouseMove={handleMouseMove}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={images[currentImage]}
                                alt={product.name}
                                className="w-full h-full object-contain transition-transform duration-100"
                                style={{
                                    transform: `scale(2)`,
                                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
                                }}
                            />
                        </div>
                        {images.length > 1 && (
                            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                                {images.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={(e) => { e.stopPropagation(); setCurrentImage(i); }}
                                        className={`w-3 h-3 rounded-full ${currentImage === i ? 'bg-yellow-500' : 'bg-white/30'}`}
                                    />
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}