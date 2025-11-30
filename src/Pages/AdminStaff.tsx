import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Search, Edit, Trash2, X, Image } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

const emptyStaff = {
    name: '',
    email: '',
    phone: '',
    brand: 'afrostyle_salon',
    role: 'stylist',
    specialties: [],
    photo: '',
    rating: 5,
    available: true
};

export default function AdminStaff() {
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const brandFilter = urlParams.get('brand') || '';

    const [search, setSearch] = useState('');
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [currentStaff, setCurrentStaff] = useState(null);
    const [uploading, setUploading] = useState(false);

    const { data: staff = [], isLoading } = useQuery({
        queryKey: ['admin-staff', brandFilter],
        queryFn: () => brandFilter
            ? base44.entities.Staff.filter({ brand: brandFilter }, '-created_date', 100)
            : base44.entities.Staff.list('-created_date', 100),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Staff.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-staff']);
            setEditDialogOpen(false);
            toast.success('Staff member added');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Staff.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-staff']);
            setEditDialogOpen(false);
            toast.success('Staff updated');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Staff.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-staff']);
            toast.success('Staff removed');
        },
    });

    const filteredStaff = staff.filter(s =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase())
    );

    const openNewStaff = () => {
        setCurrentStaff({ ...emptyStaff, brand: brandFilter || 'afrostyle_salon' });
        setEditDialogOpen(true);
    };

    const openEditStaff = (member) => {
        setCurrentStaff({ ...member });
        setEditDialogOpen(true);
    };

    const handleSave = () => {
        if (currentStaff.id) {
            updateMutation.mutate({ id: currentStaff.id, data: currentStaff });
        } else {
            createMutation.mutate(currentStaff);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            setCurrentStaff({ ...currentStaff, photo: file_url });
        } catch (err) {
            toast.error('Upload failed');
        }
        setUploading(false);
    };

    const roleColors = {
        stylist: 'bg-yellow-500/20 text-yellow-400',
        cleaner: 'bg-orange-500/20 text-orange-400',
        sales: 'bg-blue-500/20 text-blue-400',
        manager: 'bg-green-500/20 text-green-400',
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Staff</h1>
                        <p className="text-white/60">Manage your team members</p>
                    </div>
                    <AnimatedButton onClick={openNewStaff}>
                        <Plus className="w-5 h-5" />
                        Add Staff
                    </AnimatedButton>
                </div>

                {/* Search */}
                <div className="relative max-w-md mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <Input
                        placeholder="Search staff..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-12 bg-white/5 border-white/10 text-white"
                    />
                </div>

                {/* Staff Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {isLoading ? (
                        [...Array(4)].map((_, i) => (
                            <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />
                        ))
                    ) : filteredStaff.length === 0 ? (
                        <div className="col-span-full text-center py-20">
                            <p className="text-white/40">No staff members found</p>
                        </div>
                    ) : (
                        filteredStaff.map((member) => (
                            <div
                                key={member.id}
                                className="bg-zinc-900 border border-white/10 rounded-2xl p-6 text-center relative group"
                            >
                                {/* Actions */}
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => openEditStaff(member)}
                                        className="p-2 bg-white/10 rounded-lg text-white/60 hover:text-white transition-colors"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => deleteMutation.mutate(member.id)}
                                        className="p-2 bg-white/10 rounded-lg text-white/60 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Avatar */}
                                <div className="relative w-24 h-24 mx-auto mb-4">
                                    <img
                                        src={member.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=eab308&color=000&size=96`}
                                        alt={member.name}
                                        className="w-full h-full object-cover rounded-full border-4 border-yellow-500/30"
                                    />
                                    {member.available && (
                                        <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-zinc-900" />
                                    )}
                                </div>

                                <h3 className="text-white font-bold text-lg mb-1">{member.name}</h3>
                                <Badge className={roleColors[member.role]}>{member.role}</Badge>

                                <p className="text-white/40 text-sm mt-3">{member.email}</p>
                                <p className="text-white/40 text-sm">{member.phone}</p>

                                {member.specialties?.length > 0 && (
                                    <div className="flex flex-wrap justify-center gap-1 mt-4">
                                        {member.specialties.slice(0, 3).map((spec, i) => (
                                            <span key={i} className="text-xs px-2 py-1 bg-white/5 rounded-full text-white/60">
                                                {spec}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center justify-center gap-1 mt-4">
                                    {[...Array(5)].map((_, i) => (
                                        <span
                                            key={i}
                                            className={`text-lg ${i < (member.rating || 5) ? 'text-yellow-500' : 'text-white/20'}`}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Edit Dialog */}
                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{currentStaff?.id ? 'Edit Staff' : 'New Staff Member'}</DialogTitle>
                        </DialogHeader>

                        {currentStaff && (
                            <div className="space-y-4 py-4">
                                <div className="flex justify-center">
                                    {currentStaff.photo ? (
                                        <div className="relative w-24 h-24">
                                            <img src={currentStaff.photo} alt="" className="w-full h-full object-cover rounded-full" />
                                            <button
                                                onClick={() => setCurrentStaff({ ...currentStaff, photo: '' })}
                                                className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                                            >
                                                <X className="w-3 h-3 text-white" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="w-24 h-24 border-2 border-dashed border-white/20 rounded-full flex items-center justify-center cursor-pointer hover:border-yellow-500/50 transition-colors">
                                            {uploading ? (
                                                <div className="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Image className="w-6 h-6 text-white/40" />
                                            )}
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                        </label>
                                    )}
                                </div>

                                <div>
                                    <Label>Full Name</Label>
                                    <Input
                                        value={currentStaff.name}
                                        onChange={(e) => setCurrentStaff({ ...currentStaff, name: e.target.value })}
                                        className="mt-2 bg-white/5 border-white/10"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Email</Label>
                                        <Input
                                            type="email"
                                            value={currentStaff.email}
                                            onChange={(e) => setCurrentStaff({ ...currentStaff, email: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                    <div>
                                        <Label>Phone</Label>
                                        <Input
                                            value={currentStaff.phone}
                                            onChange={(e) => setCurrentStaff({ ...currentStaff, phone: e.target.value })}
                                            className="mt-2 bg-white/5 border-white/10"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Brand</Label>
                                        <Select
                                            value={currentStaff.brand}
                                            onValueChange={(v) => setCurrentStaff({ ...currentStaff, brand: v })}
                                        >
                                            <SelectTrigger className="mt-2 bg-white/5 border-white/10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-800 border-white/10">
                                                <SelectItem value="sneaker_studio">Sneaker Studio</SelectItem>
                                                <SelectItem value="afrostyle_salon">AfroStyle Salon</SelectItem>
                                                <SelectItem value="urbanwear">UrbanWear</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>Role</Label>
                                        <Select
                                            value={currentStaff.role}
                                            onValueChange={(v) => setCurrentStaff({ ...currentStaff, role: v })}
                                        >
                                            <SelectTrigger className="mt-2 bg-white/5 border-white/10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-800 border-white/10">
                                                <SelectItem value="stylist">Stylist</SelectItem>
                                                <SelectItem value="cleaner">Cleaner</SelectItem>
                                                <SelectItem value="sales">Sales</SelectItem>
                                                <SelectItem value="manager">Manager</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div>
                                    <Label>Specialties (comma separated)</Label>
                                    <Input
                                        value={currentStaff.specialties?.join(', ') || ''}
                                        onChange={(e) => setCurrentStaff({ ...currentStaff, specialties: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                                        className="mt-2 bg-white/5 border-white/10"
                                        placeholder="Braids, Locs, Twists"
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={currentStaff.available}
                                        onCheckedChange={(v) => setCurrentStaff({ ...currentStaff, available: v })}
                                    />
                                    <Label>Available for bookings</Label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <AnimatedButton variant="secondary" onClick={() => setEditDialogOpen(false)}>
                                        Cancel
                                    </AnimatedButton>
                                    <AnimatedButton onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending}>
                                        {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Staff'}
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