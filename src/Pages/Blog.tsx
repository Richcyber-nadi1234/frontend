import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Calendar, ArrowRight } from 'lucide-react';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import { useCart } from '@/components/cart/CartProvider';
import GlassCard from '@/components/ui/GlassCard';

export default function Blog() {
    const { totalItems } = useCart() || { totalItems: 0 };

    const { data: posts = [], isLoading } = useQuery({
        queryKey: ['blog-posts'],
        queryFn: () => base44.entities.ContentPage.filter({ type: 'blog', status: 'published' }, '-created_date', 50),
    });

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
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            Our <span className="text-yellow-500">Blog</span>
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl mx-auto">
                            Latest news, tips, and stories from Resh Business Center
                        </p>
                    </motion.div>

                    {isLoading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-80 bg-white/5 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-white/60 text-lg">No blog posts yet. Check back soon!</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {posts.map((post, i) => (
                                <motion.div
                                    key={post.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                >
                                    <Link to={createPageUrl(`ContentPage?slug=${post.slug}`)}>
                                        <GlassCard className="h-full group">
                                            {post.featured_image && (
                                                <div className="h-48 overflow-hidden">
                                                    <img
                                                        src={post.featured_image}
                                                        alt={post.title}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    />
                                                </div>
                                            )}
                                            <div className="p-6">
                                                <div className="flex items-center gap-2 text-white/40 text-sm mb-3">
                                                    <Calendar className="w-4 h-4" />
                                                    {new Date(post.created_date).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </div>
                                                <h2 className="text-xl font-bold text-white mb-2 group-hover:text-yellow-500 transition-colors">
                                                    {post.title}
                                                </h2>
                                                {post.excerpt && (
                                                    <p className="text-white/60 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                                                )}
                                                <span className="text-yellow-500 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                                                    Read More <ArrowRight className="w-4 h-4" />
                                                </span>
                                            </div>
                                        </GlassCard>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}