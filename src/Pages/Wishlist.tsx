import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import AnimatedButton from '@/components/ui/AnimatedButton';
import GlassCard from '@/components/ui/GlassCard';
import { useCart } from '@/components/cart/CartProvider';
import { toast } from 'sonner';

export default function Wishlist() {
    const queryClient = useQueryClient();
    const { addProduct, totalItems } = useCart() || { addProduct: () => { }, totalItems: 0 };
    const [userEmail, setUserEmail] = useState(null);

    useEffect(() => {
        const getUser = async () => {
            try {
                const user = await base44.auth.me();
                setUserEmail(user?.email);
            } catch { }
        };
        getUser();
    }, []);

    const { data: wishlistItems = [], isLoading } = useQuery({
        queryKey: ['wishlist', userEmail],
        queryFn: () => base44.entities.Wishlist.filter({ user_email: userEmail }, '-created_date', 100),
        enabled: !!userEmail,
    });

    const { data: products = [] } = useQuery({
        queryKey: ['wishlist-products'],
        queryFn: () => base44.entities.Product.list('-created_date', 500),
    });

    const removeMutation = useMutation({
        mutationFn: (id) => base44.entities.Wishlist.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['wishlist']);
            toast.success('Removed from wishlist');
        }
    });

    const getFullProduct = (productId) => products.find(p => p.id === productId);

    const handleAddToCart = (item) => {
        const fullProduct = getFullProduct(item.product_id);
        if (fullProduct) {
            addProduct(fullProduct, 1, fullProduct.sizes?.[0] || '', fullProduct.colors?.[0] || '');
            toast.success('Added to cart');
        }
    };

    if (!userEmail) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <Navigation cartCount={totalItems} />
                <div className="pt-32 pb-20 text-center px-4">
                    <Heart className="w-16 h-16 text-white/20 mx-auto mb-6" />
                    <h1 className="text-3xl font-bold text-white mb-4">Please Log In</h1>
                    <p className="text-white/60 mb-8">Log in to view your saved items</p>
                    <AnimatedButton onClick={() => base44.auth.redirectToLogin()}>
                        Log In
                    </AnimatedButton>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation cartCount={totalItems} />

            <main className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1 className="text-4xl font-bold text-white mb-4">
                            My <span className="text-yellow-500">Wishlist</span>
                        </h1>
                        <p className="text-white/60">
                            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
                        </p>
                    </motion.div>

                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    ) : wishlistItems.length === 0 ? (
                        <div className="text-center py-20">
                            <Heart className="w-20 h-20 text-white/10 mx-auto mb-6" />
                            <h2 className="text-2xl font-bold text-white mb-4">Your wishlist is empty</h2>
                            <p className="text-white/60 mb-8">Start saving items you love!</p>
                            <div className="flex gap-4 justify-center">
                                <Link to={createPageUrl('SneakerShop')}>
                                    <AnimatedButton>
                                        Shop Sneakers <ArrowRight className="w-4 h-4" />
                                    </AnimatedButton>
                                </Link>
                                <Link to={createPageUrl('UrbanwearShop')}>
                                    <AnimatedButton variant="secondary">
                                        Shop Fashion
                                    </AnimatedButton>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <AnimatePresence>
                                {wishlistItems.map((item, i) => {
                                    const fullProduct = getFullProduct(item.product_id);
                                    return (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ delay: i * 0.05 }}
                                        >
                                            <GlassCard className="group">
                                                <div className="relative aspect-square overflow-hidden">
                                                    <img
                                                        src={item.product_image || 'https://via.placeholder.com/300'}
                                                        alt={item.product_name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    />
                                                    <button
                                                        onClick={() => removeMutation.mutate(item.id)}
                                                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500/80 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="p-4">
                                                    <p className="text-white/60 text-xs uppercase mb-1">
                                                        {item.product_brand?.replace(/_/g, ' ')}
                                                    </p>
                                                    <h3 className="text-white font-bold mb-2 line-clamp-1">{item.product_name}</h3>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-yellow-500 font-bold text-lg">₵{item.product_price}</span>
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => handleAddToCart(item)}
                                                            disabled={!fullProduct}
                                                            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-black rounded-xl text-sm font-bold disabled:opacity-50"
                                                        >
                                                            <ShoppingCart className="w-4 h-4" />
                                                            Add
                                                        </motion.button>
                                                    </div>
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}