import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowLeft, Edit, Trash2, Package, Star, ShoppingCart, TrendingUp, Image, Save, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminSidebar from '@/components/admin/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

export default function AdminProductDetail() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [uploading, setUploading] = useState(false);

    const { data: product, isLoading } = useQuery({
        queryKey: ['admin-product', productId],
        queryFn: async () => {
            const products = await base44.entities.Product.filter({ id: productId });
            return products[0];
        },
        enabled: !!productId,
    });

    const { data: orders = [] } = useQuery({
        queryKey: ['product-orders', productId],
        queryFn: () => base44.entities.Order.list('-created_date', 500),
        enabled: !!productId,
    });

    const { data: reviews = [] } = useQuery({
        queryKey: ['product-reviews-admin', productId],
        queryFn: () => base44.entities.Review.filter({ reference_id: productId, type: 'product' }, '-created_date', 100),
        enabled: !!productId,
    });

    const updateMutation = useMutation({
        mutationFn: (data) => base44.entities.Product.update(productId, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-product']);
            setIsEditing(false);
            toast.success('Product updated');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => base44.entities.Product.delete(productId),
        onSuccess: () => {
            window.location.href = createPageUrl('AdminProducts');
            toast.success('Product deleted');
        },
    });

    const handleEdit = () => {
        setEditData({ ...product });
        setIsEditing(true);
    };

    const handleSave = () => {
        updateMutation.mutate(editData);
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setUploading(true);
        try {
            const urls = [];
            for (const file of files) {
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                urls.push(file_url);
            }
            setEditData({ ...editData, images: [...(editData.images || []), ...urls] });
        } catch (err) {
            toast.error('Upload failed');
        }
        setUploading(false);
    };

    // Calculate product stats
    const productOrders = orders.filter(o =>
        o.items?.some(item => item.product_id === productId)
    );
    const totalSold = productOrders.reduce((sum, o) => {
        const item = o.items?.find(i => i.product_id === productId);
        return sum + (item?.quantity || 0);
    }, 0);
    const totalRevenue = productOrders.reduce((sum, o) => {
        const item = o.items?.find(i => i.product_id === productId);
        return sum + ((item?.price || 0) * (item?.quantity || 0));
    }, 0);
    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <AdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                </main>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-zinc-950">
                <AdminSidebar />
                <main className="ml-64 p-8">
                    <p className="text-white">Product not found</p>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <Link to={createPageUrl('AdminProducts')} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-white">{product.name}</h1>
                            <p className="text-white/60">{product.brand?.replace(/_/g, ' ')} • {product.category}</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {!isEditing ? (
                            <>
                                <AnimatedButton variant="secondary" onClick={handleEdit}>
                                    <Edit className="w-4 h-4" /> Edit
                                </AnimatedButton>
                                <AnimatedButton variant="ghost" onClick={() => deleteMutation.mutate()} className="text-red-400 hover:bg-red-500/10">
                                    <Trash2 className="w-4 h-4" /> Delete
                                </AnimatedButton>
                            </>
                        ) : (
                            <>
                                <AnimatedButton onClick={handleSave} disabled={updateMutation.isPending}>
                                    <Save className="w-4 h-4" /> {updateMutation.isPending ? 'Saving...' : 'Save'}
                                </AnimatedButton>
                                <AnimatedButton variant="secondary" onClick={() => setIsEditing(false)}>
                                    <X className="w-4 h-4" /> Cancel
                                </AnimatedButton>
                            </>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <ShoppingCart className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-white">{totalSold}</p>
                        <p className="text-white/60 text-sm">Units Sold</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <TrendingUp className="w-5 h-5 text-green-500 mb-2" />
                        <p className="text-2xl font-bold text-green-400">₵{totalRevenue.toLocaleString()}</p>
                        <p className="text-white/60 text-sm">Revenue</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Star className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-yellow-400">{avgRating}</p>
                        <p className="text-white/60 text-sm">Avg. Rating ({reviews.length} reviews)</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Package className="w-5 h-5 text-blue-500 mb-2" />
                        <p className={`text-2xl font-bold ${product.stock <= 5 ? 'text-red-400' : 'text-white'}`}>{product.stock || 0}</p>
                        <p className="text-white/60 text-sm">In Stock</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <Tabs defaultValue="details" className="w-full">
                            <TabsList className="bg-white/5 p-1 rounded-xl mb-6">
                                <TabsTrigger value="details" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                    Details
                                </TabsTrigger>
                                <TabsTrigger value="images" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                    Images
                                </TabsTrigger>
                                <TabsTrigger value="reviews" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                    Reviews ({reviews.length})
                                </TabsTrigger>
                                <TabsTrigger value="orders" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                    Orders ({productOrders.length})
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="details">
                                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                                    {isEditing ? (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label>Name</Label>
                                                    <Input value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                                <div>
                                                    <Label>Category</Label>
                                                    <Input value={editData.category} onChange={(e) => setEditData({ ...editData, category: e.target.value })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                            </div>
                                            <div>
                                                <Label>Description</Label>
                                                <Textarea value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} className="mt-1 bg-white/5 border-white/10 text-white" rows={4} />
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div>
                                                    <Label>Price (₵)</Label>
                                                    <Input type="number" value={editData.price} onChange={(e) => setEditData({ ...editData, price: parseFloat(e.target.value) || 0 })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                                <div>
                                                    <Label>Original Price (₵)</Label>
                                                    <Input type="number" value={editData.original_price || ''} onChange={(e) => setEditData({ ...editData, original_price: parseFloat(e.target.value) || 0 })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                                <div>
                                                    <Label>Stock</Label>
                                                    <Input type="number" value={editData.stock} onChange={(e) => setEditData({ ...editData, stock: parseInt(e.target.value) || 0 })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label>Sizes (comma separated)</Label>
                                                    <Input value={editData.sizes?.join(', ') || ''} onChange={(e) => setEditData({ ...editData, sizes: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                                <div>
                                                    <Label>Colors (comma separated)</Label>
                                                    <Input value={editData.colors?.join(', ') || ''} onChange={(e) => setEditData({ ...editData, colors: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} className="mt-1 bg-white/5 border-white/10 text-white" />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Switch checked={editData.featured} onCheckedChange={(v) => setEditData({ ...editData, featured: v })} />
                                                <Label>Featured Product</Label>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            <div>
                                                <h3 className="text-lg font-bold text-white mb-2">Description</h3>
                                                <p className="text-white/70">{product.description || 'No description'}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <p className="text-white/60 text-sm">Brand</p>
                                                    <p className="text-white font-medium">{product.sneaker_brand || product.brand?.replace(/_/g, ' ')}</p>
                                                </div>
                                                <div>
                                                    <p className="text-white/60 text-sm">Material</p>
                                                    <p className="text-white font-medium">{product.material || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-white/60 text-sm">Condition</p>
                                                    <p className="text-white font-medium capitalize">{product.condition}</p>
                                                </div>
                                                <div>
                                                    <p className="text-white/60 text-sm">Featured</p>
                                                    <p className="text-white font-medium">{product.featured ? 'Yes' : 'No'}</p>
                                                </div>
                                            </div>
                                            {product.sizes?.length > 0 && (
                                                <div>
                                                    <p className="text-white/60 text-sm mb-2">Available Sizes</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {product.sizes.map(s => <Badge key={s} className="bg-white/10">{s}</Badge>)}
                                                    </div>
                                                </div>
                                            )}
                                            {product.colors?.length > 0 && (
                                                <div>
                                                    <p className="text-white/60 text-sm mb-2">Available Colors</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {product.colors.map(c => <Badge key={c} className="bg-white/10">{c}</Badge>)}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="images">
                                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                                    <div className="grid grid-cols-3 gap-4">
                                        {(isEditing ? editData.images : product.images)?.map((img, i) => (
                                            <div key={i} className="relative aspect-square">
                                                <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                                                {isEditing && (
                                                    <button
                                                        onClick={() => setEditData({ ...editData, images: editData.images.filter((_, j) => j !== i) })}
                                                        className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                                                    >
                                                        <X className="w-3 h-3 text-white" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {isEditing && (
                                            <label className="aspect-square border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-yellow-500/50">
                                                {uploading ? (
                                                    <div className="w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <>
                                                        <Image className="w-8 h-8 text-white/40 mb-2" />
                                                        <span className="text-white/40 text-sm">Add Image</span>
                                                    </>
                                                )}
                                                <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} />
                                            </label>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="reviews">
                                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                                    {reviews.length === 0 ? (
                                        <p className="text-white/40 text-center py-8">No reviews yet</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {reviews.map((review) => (
                                                <div key={review.id} className="p-4 bg-white/5 rounded-xl">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <p className="text-white font-medium">{review.customer_name}</p>
                                                        <div className="flex items-center gap-1">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-white/20'}`} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <p className="text-white/70">{review.comment}</p>
                                                    <p className="text-white/40 text-sm mt-2">{review.created_date && format(new Date(review.created_date), 'MMM d, yyyy')}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="orders">
                                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                                    {productOrders.length === 0 ? (
                                        <p className="text-white/40 text-center py-8">No orders for this product</p>
                                    ) : (
                                        <div className="space-y-3">
                                            {productOrders.slice(0, 20).map((order) => (
                                                <div key={order.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                                    <div>
                                                        <p className="text-white font-medium">#{order.id?.slice(-8)}</p>
                                                        <p className="text-white/60 text-sm">{order.customer_name}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-yellow-500 font-bold">₵{order.total}</p>
                                                        <p className="text-white/60 text-sm">{order.created_date && format(new Date(order.created_date), 'MMM d')}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Price Card */}
                        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4">Pricing</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-white/60">Current Price</span>
                                    <span className="text-2xl font-bold text-yellow-500">₵{product.price}</span>
                                </div>
                                {product.original_price > product.price && (
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Original Price</span>
                                        <span className="text-white/40 line-through">₵{product.original_price}</span>
                                    </div>
                                )}
                                {product.original_price > product.price && (
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Discount</span>
                                        <Badge className="bg-red-500/20 text-red-400">
                                            -{Math.round((1 - product.price / product.original_price) * 100)}%
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <Link to={createPageUrl(`ProductDetail?id=${productId}`)} target="_blank">
                                    <AnimatedButton variant="secondary" className="w-full justify-start">
                                        View on Store
                                    </AnimatedButton>
                                </Link>
                                <AnimatedButton
                                    variant="secondary"
                                    className="w-full justify-start"
                                    onClick={() => { handleEdit(); setEditData({ ...product, stock: (product.stock || 0) + 10 }); }}
                                >
                                    Restock (+10)
                                </AnimatedButton>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}