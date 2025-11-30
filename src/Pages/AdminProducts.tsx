import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit, Trash2, X, Image, Eye, DollarSign, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

const emptyProduct = {
    name: '',
    brand: 'sneaker_studio',
    category: '',
    description: '',
    price: 0,
    original_price: 0,
    images: [],
    sizes: [],
    colors: [],
    stock: 0,
    condition: 'new',
    featured: false
};

export default function AdminProducts() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const brandFilter = urlParams.get('brand') || '';

    const [search, setSearch] = useState('');
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [uploading, setUploading] = useState(false);

    const { data: products = [], isLoading } = useQuery({
        queryKey: ['admin-products', brandFilter],
        queryFn: () => brandFilter
            ? base44.entities.Product.filter({ brand: brandFilter }, '-created_date', 200)
            : base44.entities.Product.list('-created_date', 200),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Product.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-products']);
            setEditDialogOpen(false);
            toast.success('Product created');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-products']);
            setEditDialogOpen(false);
            toast.success('Product updated');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Product.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-products']);
            toast.success('Product deleted');
        },
    });

    const filteredProducts = products.filter(p =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.category?.toLowerCase().includes(search.toLowerCase())
    );

    const openNewProduct = () => {
        setCurrentProduct({ ...emptyProduct, brand: brandFilter || 'sneaker_studio' });
        setEditDialogOpen(true);
    };

    const openEditProduct = (product) => {
        setCurrentProduct({ ...product });
        setEditDialogOpen(true);
    };

    const handleSave = () => {
        if (currentProduct.id) {
            updateMutation.mutate({ id: currentProduct.id, data: currentProduct });
        } else {
            createMutation.mutate(currentProduct);
        }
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
            setCurrentProduct({ ...currentProduct, images: [...(currentProduct.images || []), ...urls] });
        } catch (err) {
            toast.error('Upload failed');
        }
        setUploading(false);
    };

    const removeImage = (index) => {
        const newImages = currentProduct.images.filter((_, i) => i !== index);
        setCurrentProduct({ ...currentProduct, images: newImages });
    };

    const brandColors = {
        sneaker_studio: 'bg-yellow-500/20 text-yellow-400',
        urbanwear: 'bg-blue-500/20 text-blue-400',
    };

    // Stats
    const stats = {
        total: products.length,
        inStock: products.filter(p => p.stock > 0).length,
        lowStock: products.filter(p => p.stock <= 5 && p.stock > 0).length,
        outOfStock: products.filter(p => p.stock === 0).length,
        totalValue: products.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0)
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Product Management</h1>
                        <p className="text-white/60">Full control over your product inventory</p>
                    </div>
                    <AnimatedButton onClick={openNewProduct}>
                        <Plus className="w-5 h-5" />
                        Add Product
                    </AnimatedButton>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-5 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Package className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-white">{stats.total}</p>
                        <p className="text-white/60 text-sm">Total Products</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="w-5 h-5 rounded-full bg-green-500 mb-2" />
                        <p className="text-2xl font-bold text-green-400">{stats.inStock}</p>
                        <p className="text-white/60 text-sm">In Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="w-5 h-5 rounded-full bg-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-yellow-400">{stats.lowStock}</p>
                        <p className="text-white/60 text-sm">Low Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="w-5 h-5 rounded-full bg-red-500 mb-2" />
                        <p className="text-2xl font-bold text-red-400">{stats.outOfStock}</p>
                        <p className="text-white/60 text-sm">Out of Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <DollarSign className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-yellow-500">₵{stats.totalValue.toLocaleString()}</p>
                        <p className="text-white/60 text-sm">Inventory Value</p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-md mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <Input
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-12 bg-white/5 border-white/10 text-white"
                    />
                </div>

                {/* Products Table */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-white/60 font-medium">Product</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Brand</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Category</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Price</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Stock</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Featured</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i} className="border-b border-white/5">
                                            <td colSpan={7} className="p-4">
                                                <div className="h-12 bg-white/5 rounded animate-pulse" />
                                            </td>
                                        </tr>
                                    ))
                                ) : filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-white/40">No products found</td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <tr key={product.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={product.images?.[0] || 'https://via.placeholder.com/50'}
                                                        alt={product.name}
                                                        className="w-12 h-12 rounded-lg object-cover"
                                                    />
                                                    <div>
                                                        <p className="text-white font-medium">{product.name}</p>
                                                        <p className="text-white/40 text-sm">{product.condition}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <Badge className={brandColors[product.brand]}>{product.brand?.replace(/_/g, ' ')}</Badge>
                                            </td>
                                            <td className="p-4 text-white/60">{product.category}</td>
                                            <td className="p-4 text-yellow-500 font-bold">₵{product.price}</td>
                                            <td className="p-4">
                                                <span className={`font-medium ${product.stock <= 5 ? 'text-red-400' : 'text-white'}`}>
                                                    {product.stock}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {product.featured && <Badge className="bg-yellow-500/20 text-yellow-400">Featured</Badge>}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        to={createPageUrl(`AdminProductDetail?id=${product.id}`)}
                                                        className="p-2 text-white/40 hover:text-yellow-500 transition-colors"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => openEditProduct(product)}
                                                        className="p-2 text-white/40 hover:text-white transition-colors"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteMutation.mutate(product.id)}
                                                        className="p-2 text-white/40 hover:text-red-400 transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit Dialog */}
                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{currentProduct?.id ? 'Edit Product' : 'New Product'}</DialogTitle>
                        </DialogHeader>

                        {currentProduct && (
                            <div className="space-y-6 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Product Name</Label>
                                        <Input
                                            value={currentProduct.name}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Brand</Label>
                                        <Select
                                            value={currentProduct.brand}
                                            onValueChange={(v) => setCurrentProduct({ ...currentProduct, brand: v })}
                                        >
                                            <SelectTrigger className="mt-2 bg-white/5 border-white/10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-800 border-white/10">
                                                <SelectItem value="sneaker_studio">Sneaker Studio</SelectItem>
                                                <SelectItem value="urbanwear">UrbanWear</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label>Category</Label>
                                        <Input
                                            value={currentProduct.category}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, category: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Sneaker Brand</Label>
                                        <Input
                                            value={currentProduct.sneaker_brand || ''}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, sneaker_brand: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                            placeholder="Nike, Adidas, etc."
                                        />
                                    </div>
                                    <div>
                                        <Label>Condition</Label>
                                        <Select
                                            value={currentProduct.condition}
                                            onValueChange={(v) => setCurrentProduct({ ...currentProduct, condition: v })}
                                        >
                                            <SelectTrigger className="mt-2 bg-white/5 border-white/10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-800 border-white/10">
                                                <SelectItem value="new">New</SelectItem>
                                                <SelectItem value="pre-owned">Pre-owned</SelectItem>
                                                <SelectItem value="restored">Restored</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div>
                                    <Label>Description</Label>
                                    <Textarea
                                        value={currentProduct.description}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                                        className="mt-2 bg-white/5 border-white/10"
                                        rows={3}
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label>Price (₵)</Label>
                                        <Input
                                            type="number"
                                            value={currentProduct.price}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, price: parseFloat(e.target.value) || 0 })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Original Price (₵)</Label>
                                        <Input
                                            type="number"
                                            value={currentProduct.original_price}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, original_price: parseFloat(e.target.value) || 0 })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Stock</Label>
                                        <Input
                                            type="number"
                                            value={currentProduct.stock}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, stock: parseInt(e.target.value) || 0 })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label>Sizes (comma separated)</Label>
                                        <Input
                                            value={currentProduct.sizes?.join(', ') || ''}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, sizes: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                                            className="mt-2 bg-white/5 border-white/10"
                                            placeholder="40, 41, 42, 43"
                                        />
                                    </div>
                                    <div>
                                        <Label>Colors (comma separated)</Label>
                                        <Input
                                            value={currentProduct.colors?.join(', ') || ''}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, colors: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                                            className="mt-2 bg-white/5 border-white/10"
                                            placeholder="Black, White, Red"
                                        />
                                    </div>
                                    <div>
                                        <Label>Material</Label>
                                        <Input
                                            value={currentProduct.material || ''}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, material: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                            placeholder="Leather, Canvas, etc."
                                        />
                                    </div>
                                </div>

                                {/* Images */}
                                <div>
                                    <Label>Images</Label>
                                    <div className="mt-2 flex flex-wrap gap-3">
                                        {currentProduct.images?.map((img, i) => (
                                            <div key={i} className="relative w-20 h-20">
                                                <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                                                <button
                                                    onClick={() => removeImage(i)}
                                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                                                >
                                                    <X className="w-3 h-3 text-white" />
                                                </button>
                                            </div>
                                        ))}
                                        <label className="w-20 h-20 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center cursor-pointer hover:border-yellow-500/50 transition-colors">
                                            {uploading ? (
                                                <div className="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Image className="w-6 h-6 text-white/40" />
                                            )}
                                            <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} />
                                        </label>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={currentProduct.featured}
                                        onCheckedChange={(v) => setCurrentProduct({ ...currentProduct, featured: v })}
                                    />
                                    <Label>Featured Product</Label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <AnimatedButton variant="secondary" onClick={() => setEditDialogOpen(false)}>
                                        Cancel
                                    </AnimatedButton>
                                    <AnimatedButton onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending}>
                                        {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Product'}
                                    </AnimatedButton>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}