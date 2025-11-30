import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Search, Edit, Trash2, X, Upload, Image } from 'lucide-react';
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

const emptyService = {
    name: '',
    brand: 'sneaker_studio',
    category: '',
    description: '',
    price: 0,
    duration: 30,
    image: '',
    popular: false
};

export default function AdminServices() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const brandFilter = urlParams.get('brand') || '';

    const [search, setSearch] = useState('');
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [currentService, setCurrentService] = useState(null);
    const [uploading, setUploading] = useState(false);

    const { data: services = [], isLoading } = useQuery({
        queryKey: ['admin-services', brandFilter],
        queryFn: () => brandFilter
            ? base44.entities.Service.filter({ brand: brandFilter }, '-created_date', 200)
            : base44.entities.Service.list('-created_date', 200),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Service.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-services']);
            setEditDialogOpen(false);
            toast.success('Service created');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Service.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-services']);
            setEditDialogOpen(false);
            toast.success('Service updated');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Service.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-services']);
            toast.success('Service deleted');
        },
    });

    const filteredServices = services.filter(s =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.category?.toLowerCase().includes(search.toLowerCase())
    );

    const openNewService = () => {
        setCurrentService({ ...emptyService, brand: brandFilter || 'sneaker_studio' });
        setEditDialogOpen(true);
    };

    const openEditService = (service) => {
        setCurrentService({ ...service });
        setEditDialogOpen(true);
    };

    const handleSave = () => {
        if (currentService.id) {
            updateMutation.mutate({ id: currentService.id, data: currentService });
        } else {
            createMutation.mutate(currentService);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            setCurrentService({ ...currentService, image: file_url });
        } catch (err) {
            toast.error('Upload failed');
        }
        setUploading(false);
    };

    const brandColors = {
        sneaker_studio: 'bg-yellow-500/20 text-yellow-400',
        afrostyle_salon: 'bg-yellow-500/20 text-yellow-400',
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Services</h1>
                        <p className="text-white/60">Manage your service offerings</p>
                    </div>
                    <AnimatedButton onClick={openNewService}>
                        <Plus className="w-5 h-5" />
                        Add Service
                    </AnimatedButton>
                </div>

                {/* Search */}
                <div className="relative max-w-md mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <Input
                        placeholder="Search services..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-12 bg-white/5 border-white/10 text-white"
                    />
                </div>

                {/* Services Table */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-white/60 font-medium">Service</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Brand</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Category</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Duration</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Price</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Popular</th>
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
                                ) : filteredServices.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-white/40">No services found</td>
                                    </tr>
                                ) : (
                                    filteredServices.map((service) => (
                                        <tr key={service.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={service.image || 'https://via.placeholder.com/50'}
                                                        alt={service.name}
                                                        className="w-12 h-12 rounded-lg object-cover"
                                                    />
                                                    <div>
                                                        <p className="text-white font-medium">{service.name}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <Badge className={brandColors[service.brand]}>
                                                    {service.brand === 'afrostyle_salon' ? 'AfroStyle' : 'Sneakers'}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-white/60 capitalize">{service.category?.replace(/_/g, ' ')}</td>
                                            <td className="p-4 text-white">{service.duration} min</td>
                                            <td className="p-4 text-yellow-500 font-bold">₵{service.price}</td>
                                            <td className="p-4">
                                                {service.popular && <Badge className="bg-yellow-500/20 text-yellow-400">Popular</Badge>}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditService(service)}
                                                        className="p-2 text-white/40 hover:text-white transition-colors"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteMutation.mutate(service.id)}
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
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{currentService?.id ? 'Edit Service' : 'New Service'}</DialogTitle>
                        </DialogHeader>

                        {currentService && (
                            <div className="space-y-4 py-4">
                                <div>
                                    <Label>Service Name</Label>
                                    <Input
                                        value={currentService.name}
                                        onChange={(e) => setCurrentService({ ...currentService, name: e.target.value })}
                                        className="mt-2 bg-white/5 border-white/10"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Brand</Label>
                                        <Select
                                            value={currentService.brand}
                                            onValueChange={(v) => setCurrentService({ ...currentService, brand: v })}
                                        >
                                            <SelectTrigger className="mt-2 bg-white/5 border-white/10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-800 border-white/10">
                                                <SelectItem value="sneaker_studio">Sneaker Studio</SelectItem>
                                                <SelectItem value="afrostyle_salon">AfroStyle Salon</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>Category</Label>
                                        <Input
                                            value={currentService.category}
                                            onChange={(e) => setCurrentService({ ...currentService, category: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                            placeholder="e.g. braids, deep_clean"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label>Description</Label>
                                    <Textarea
                                        value={currentService.description}
                                        onChange={(e) => setCurrentService({ ...currentService, description: e.target.value })}
                                        className="mt-2 bg-white/5 border-white/10"
                                        rows={3}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Price (₵)</Label>
                                        <Input
                                            type="number"
                                            value={currentService.price}
                                            onChange={(e) => setCurrentService({ ...currentService, price: parseFloat(e.target.value) || 0 })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Duration (minutes)</Label>
                                        <Input
                                            type="number"
                                            value={currentService.duration}
                                            onChange={(e) => setCurrentService({ ...currentService, duration: parseInt(e.target.value) || 0 })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                </div>

                                {/* Image */}
                                <div>
                                    <Label>Service Image</Label>
                                    <div className="mt-2 flex items-center gap-4">
                                        {currentService.image ? (
                                            <div className="relative w-24 h-24">
                                                <img src={currentService.image} alt="" className="w-full h-full object-cover rounded-lg" />
                                                <button
                                                    onClick={() => setCurrentService({ ...currentService, image: '' })}
                                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                                                >
                                                    <X className="w-3 h-3 text-white" />
                                                </button>
                                            </div>
                                        ) : (
                                            <label className="w-24 h-24 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center cursor-pointer hover:border-yellow-500/50 transition-colors">
                                                {uploading ? (
                                                    <div className="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <Image className="w-6 h-6 text-white/40" />
                                                )}
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                            </label>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={currentService.popular}
                                        onCheckedChange={(v) => setCurrentService({ ...currentService, popular: v })}
                                    />
                                    <Label>Mark as Popular</Label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <AnimatedButton variant="secondary" onClick={() => setEditDialogOpen(false)}>
                                        Cancel
                                    </AnimatedButton>
                                    <AnimatedButton onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending}>
                                        {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Service'}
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