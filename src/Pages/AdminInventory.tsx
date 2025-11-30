import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Package, AlertTriangle, TrendingUp, TrendingDown, Search, Edit, Save, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

export default function AdminInventory() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [stockFilter, setStockFilter] = useState('all');
    const [brandFilter, setBrandFilter] = useState('all');
    const [editingId, setEditingId] = useState(null);
    const [editStock, setEditStock] = useState(0);

    const { data: products = [], isLoading } = useQuery({
        queryKey: ['inventory-products'],
        queryFn: () => base44.entities.Product.list('stock', 500),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory-products']);
            setEditingId(null);
            toast.success('Stock updated');
        },
    });

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
                p.category?.toLowerCase().includes(search.toLowerCase());
            const matchesBrand = brandFilter === 'all' || p.brand === brandFilter;
            let matchesStock = true;
            if (stockFilter === 'out') matchesStock = p.stock === 0;
            else if (stockFilter === 'low') matchesStock = p.stock > 0 && p.stock <= 5;
            else if (stockFilter === 'in') matchesStock = p.stock > 5;
            return matchesSearch && matchesBrand && matchesStock;
        });
    }, [products, search, brandFilter, stockFilter]);

    const stats = useMemo(() => ({
        total: products.length,
        inStock: products.filter(p => p.stock > 5).length,
        lowStock: products.filter(p => p.stock > 0 && p.stock <= 5).length,
        outOfStock: products.filter(p => p.stock === 0).length,
        totalUnits: products.reduce((sum, p) => sum + (p.stock || 0), 0),
        totalValue: products.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0)
    }), [products]);

    const startEdit = (product) => {
        setEditingId(product.id);
        setEditStock(product.stock || 0);
    };

    const saveEdit = (id) => {
        updateMutation.mutate({ id, data: { stock: editStock } });
    };

    const getStockStatus = (stock) => {
        if (stock === 0) return { label: 'Out of Stock', color: 'bg-red-500/20 text-red-400' };
        if (stock <= 5) return { label: 'Low Stock', color: 'bg-yellow-500/20 text-yellow-400' };
        return { label: 'In Stock', color: 'bg-green-500/20 text-green-400' };
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Inventory Management</h1>
                        <p className="text-white/60">Track and manage product stock levels</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Package className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-white">{stats.total}</p>
                        <p className="text-white/60 text-sm">Products</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <TrendingUp className="w-5 h-5 text-green-500 mb-2" />
                        <p className="text-2xl font-bold text-green-400">{stats.inStock}</p>
                        <p className="text-white/60 text-sm">In Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <AlertTriangle className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-yellow-400">{stats.lowStock}</p>
                        <p className="text-white/60 text-sm">Low Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <TrendingDown className="w-5 h-5 text-red-500 mb-2" />
                        <p className="text-2xl font-bold text-red-400">{stats.outOfStock}</p>
                        <p className="text-white/60 text-sm">Out of Stock</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Package className="w-5 h-5 text-blue-500 mb-2" />
                        <p className="text-2xl font-bold text-blue-400">{stats.totalUnits}</p>
                        <p className="text-white/60 text-sm">Total Units</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-2xl font-bold text-yellow-500">₵{stats.totalValue.toLocaleString()}</p>
                        <p className="text-white/60 text-sm">Inventory Value</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <Input
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-12 bg-white/5 border-white/10 text-white"
                        />
                    </div>
                    <Select value={stockFilter} onValueChange={setStockFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Stock" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Stock</SelectItem>
                            <SelectItem value="in">In Stock</SelectItem>
                            <SelectItem value="low">Low Stock</SelectItem>
                            <SelectItem value="out">Out of Stock</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={brandFilter} onValueChange={setBrandFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Brand" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Brands</SelectItem>
                            <SelectItem value="sneaker_studio">Sneaker Studio</SelectItem>
                            <SelectItem value="urbanwear">UrbanWear</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Inventory Table */}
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
                                    <th className="text-left p-4 text-white/60 font-medium">Status</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Value</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i} className="border-b border-white/5">
                                            <td colSpan={8} className="p-4">
                                                <div className="h-12 bg-white/5 rounded animate-pulse" />
                                            </td>
                                        </tr>
                                    ))
                                ) : filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-white/40">No products found</td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => {
                                        const status = getStockStatus(product.stock);
                                        return (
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
                                                            <p className="text-white/40 text-sm">{product.sneaker_brand}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <Badge className={product.brand === 'sneaker_studio' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'}>
                                                        {product.brand?.replace(/_/g, ' ')}
                                                    </Badge>
                                                </td>
                                                <td className="p-4 text-white/60">{product.category}</td>
                                                <td className="p-4 text-yellow-500 font-bold">₵{product.price}</td>
                                                <td className="p-4">
                                                    {editingId === product.id ? (
                                                        <Input
                                                            type="number"
                                                            value={editStock}
                                                            onChange={(e) => setEditStock(parseInt(e.target.value) || 0)}
                                                            className="w-20 bg-white/5 border-white/10 text-white"
                                                        />
                                                    ) : (
                                                        <span className={`font-bold ${product.stock === 0 ? 'text-red-400' : product.stock <= 5 ? 'text-yellow-400' : 'text-white'}`}>
                                                            {product.stock || 0}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <Badge className={status.color}>{status.label}</Badge>
                                                </td>
                                                <td className="p-4 text-white">₵{(product.price * (product.stock || 0)).toLocaleString()}</td>
                                                <td className="p-4">
                                                    {editingId === product.id ? (
                                                        <div className="flex gap-2">
                                                            <button onClick={() => saveEdit(product.id)} className="p-2 text-green-400 hover:bg-green-500/20 rounded">
                                                                <Save className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={() => setEditingId(null)} className="p-2 text-red-400 hover:bg-red-500/20 rounded">
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button onClick={() => startEdit(product)} className="p-2 text-white/40 hover:text-white transition-colors">
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}