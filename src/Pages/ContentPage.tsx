import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import { useCart } from '@/components/cart/CartProvider';
import { Loader2 } from 'lucide-react';

export default function ContentPage() {
    const { totalItems } = useCart() || { totalItems: 0 };
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug');

    const { data: pages = [], isLoading } = useQuery({
        queryKey: ['content-page', slug],
        queryFn: () => base44.entities.ContentPage.filter({ slug, status: 'published' }, '-created_date', 1),
        enabled: !!slug,
    });

    const page = pages[0];

    useEffect(() => {
        if (page) {
            document.title = page.meta_title || page.title + ' | Resh Business Center';
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription && page.meta_description) {
                metaDescription.content = page.meta_description;
            }
        }
    }, [page]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
            </div>
        );
    }

    if (!page) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <Navigation cartCount={totalItems} />
                <div className="pt-32 pb-20 text-center">
                    <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
                    <p className="text-white/60">The page you're looking for doesn't exist.</p>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation cartCount={totalItems} />

            {/* Hero */}
            {page.featured_image && (
                <div className="relative h-64 md:h-96">
                    <img src={page.featured_image} alt={page.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
                </div>
            )}

            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
                <motion.article
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">{page.title}</h1>

                    {page.type === 'blog' && page.created_date && (
                        <p className="text-white/40 mb-8">
                            {new Date(page.created_date).toLocaleDateString('en-US', {
                                year: 'numeric', month: 'long', day: 'numeric'
                            })}
                        </p>
                    )}

                    <div
                        className="prose prose-lg prose-invert max-w-none 
              prose-headings:text-white prose-p:text-white/80 
              prose-a:text-yellow-500 prose-strong:text-white
              prose-ul:text-white/80 prose-ol:text-white/80
              prose-blockquote:border-yellow-500 prose-blockquote:text-white/60"
                        dangerouslySetInnerHTML={{ __html: page.content }}
                    />
                </motion.article>
            </main>

            <Footer />
        </div>
    );
}