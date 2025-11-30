import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Camera, Edit, ShoppingBag, Calendar, Star, LogOut, ChevronDown, ChevronUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Navigation from '@/components/shared/Navigation';
import Footer from '@/components/shared/Footer';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import BookingCard from '@/components/profile/BookingCard';
import OrderTracking from '@/components/order/OrderTracking';
import LoyaltyCard from '@/components/loyalty/LoyaltyCard';
import { toast } from 'sonner';

export default function Profile() {
    const queryClient = useQueryClient();
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [editData, setEditData] = useState({
        full_name: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        const loadUser = async () => {
            try {
                const u = await base44.auth.me();
                setUser(u);
                setEditData({
                    full_name: u.full_name || '',
                    phone: u.phone || '',
                    address: u.address || ''
                });
            } catch (e) {
                base44.auth.redirectToLogin();
            }
        };
        loadUser();
    }, []);

    const { data: orders = [] } = useQuery({
        queryKey: ['my-orders', user?.email],
        queryFn: () => base44.entities.Order.filter({ customer_email: user?.email }, '-created_date', 50),
        enabled: !!user?.email,
    });

    const { data: bookings = [] } = useQuery({
        queryKey: ['my-bookings', user?.email],
        queryFn: () => base44.entities.Booking.filter({ customer_email: user?.email }, '-created_date', 50),
        enabled: !!user?.email,
    });

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            await base44.auth.updateMe({ photo: file_url });
            const updated = await base44.auth.me();
            setUser(updated);
            toast.success('Photo updated');
        } catch (err) {
            toast.error('Upload failed');
        }
        setUploading(false);
    };

    const handleSave = async () => {
        try {
            await base44.auth.updateMe(editData);
            const updated = await base44.auth.me();
            setUser(updated);
            setIsEditing(false);
            toast.success('Profile updated');
        } catch (err) {
            toast.error('Update failed');
        }
    };

    const handleLogout = () => {
        base44.auth.logout('/');
    };

    const statusColors = {
        pending: 'bg-yellow-500/20 text-yellow-400',
        confirmed: 'bg-blue-500/20 text-blue-400',
        processing: 'bg-yellow-500/20 text-yellow-400',
        in_progress: 'bg-yellow-500/20 text-yellow-400',
        completed: 'bg-green-500/20 text-green-400',
        delivered: 'bg-green-500/20 text-green-400',
        cancelled: 'bg-red-500/20 text-red-400',
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return <ProfileContent user={user} setUser={setUser} isEditing={isEditing} setIsEditing={setIsEditing} editData={editData} setEditData={setEditData} uploading={uploading} handlePhotoUpload={handlePhotoUpload} handleSave={handleSave} handleLogout={handleLogout} orders={orders} bookings={bookings} statusColors={statusColors} />;
}

function OrderCard({ order, index, statusColors }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
        >
            <GlassCard className="p-6">
                <div
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                    onClick={() => setExpanded(!expanded)}
                >
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-white font-bold">Order #{order.id?.slice(-8)}</span>
                            <Badge className={statusColors[order.status]}>{order.status}</Badge>
                        </div>
                        <p className="text-white/60 text-sm">
                            {order.created_date && format(new Date(order.created_date), 'MMM d, yyyy')} • {order.items?.length || 0} items
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold text-yellow-500">₵{order.total}</span>
                        {expanded ? <ChevronUp className="w-5 h-5 text-white/40" /> : <ChevronDown className="w-5 h-5 text-white/40" />}
                    </div>
                </div>

                {expanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 pt-6 border-t border-white/10"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-white font-medium mb-3">Items</h4>
                                <div className="space-y-2">
                                    {order.items?.map((item, j) => (
                                        <div key={j} className="flex justify-between p-2 bg-white/5 rounded-lg">
                                            <span className="text-white">{item.product_name}</span>
                                            <span className="text-white/60">x{item.quantity} • ₵{item.price}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <OrderTracking order={order} />
                        </div>
                    </motion.div>
                )}
            </GlassCard>
        </motion.div>
    );
}

function ProfileContent({ user, setUser, isEditing, setIsEditing, editData, setEditData, uploading, handlePhotoUpload, handleSave, handleLogout, orders, bookings, statusColors }) {

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navigation brand="sneaker_studio" />

            <section className="pt-24 pb-20 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Profile Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <GlassCard glow className="p-8">
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                {/* Avatar */}
                                <div className="relative">
                                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-yellow-500/30">
                                        <img
                                            src={user.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name || user.email)}&background=eab308&color=000&size=128`}
                                            alt={user.full_name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <label className="absolute bottom-0 right-0 w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-yellow-400 transition-colors">
                                        {uploading ? (
                                            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Camera className="w-5 h-5 text-black" />
                                        )}
                                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={uploading} />
                                    </label>
                                </div>

                                {/* Info */}
                                <div className="flex-1 text-center md:text-left">
                                    {isEditing ? (
                                        <div className="space-y-4 max-w-md">
                                            <div>
                                                <Label className="text-white">Full Name</Label>
                                                <Input
                                                    value={editData.full_name}
                                                    onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Phone</Label>
                                                <Input
                                                    value={editData.phone}
                                                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-white">Address</Label>
                                                <Textarea
                                                    value={editData.address}
                                                    onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                    rows={2}
                                                />
                                            </div>
                                            <div className="flex gap-3">
                                                <AnimatedButton onClick={handleSave}>Save Changes</AnimatedButton>
                                                <AnimatedButton variant="secondary" onClick={() => setIsEditing(false)}>Cancel</AnimatedButton>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <h1 className="text-3xl font-bold text-white mb-2">{user.full_name || 'User'}</h1>
                                            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-white/60 mb-4">
                                                <span className="flex items-center gap-2">
                                                    <Mail className="w-4 h-4" />
                                                    {user.email}
                                                </span>
                                                {user.phone && (
                                                    <span className="flex items-center gap-2">
                                                        <Phone className="w-4 h-4" />
                                                        {user.phone}
                                                    </span>
                                                )}
                                            </div>
                                            {user.address && (
                                                <p className="flex items-center gap-2 text-white/60 mb-4">
                                                    <MapPin className="w-4 h-4" />
                                                    {user.address}
                                                </p>
                                            )}
                                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                                <AnimatedButton variant="secondary" onClick={() => setIsEditing(true)}>
                                                    <Edit className="w-4 h-4" />
                                                    Edit Profile
                                                </AnimatedButton>
                                                <AnimatedButton variant="ghost" onClick={handleLogout} className="text-red-400 hover:bg-red-500/10">
                                                    <LogOut className="w-4 h-4" />
                                                    Logout
                                                </AnimatedButton>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Stats */}
                                <div className="flex gap-6">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-yellow-500">{orders.length}</p>
                                        <p className="text-white/60 text-sm">Orders</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-yellow-500">{bookings.length}</p>
                                        <p className="text-white/60 text-sm">Bookings</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-yellow-500">
                                            ₵{orders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString()}
                                        </p>
                                        <p className="text-white/60 text-sm">Spent</p>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Loyalty Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <LoyaltyCard
                            user={user}
                            totalSpent={orders.reduce((sum, o) => sum + (o.total || 0), 0)}
                        />
                    </motion.div>

                    {/* Tabs */}
                    <Tabs defaultValue="bookings" className="w-full">
                        <TabsList className="bg-white/5 p-1 rounded-xl mb-8">
                            <TabsTrigger
                                value="bookings"
                                className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-6 py-2"
                            >
                                <Calendar className="w-4 h-4 mr-2" />
                                My Bookings
                            </TabsTrigger>
                            <TabsTrigger
                                value="orders"
                                className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-6 py-2"
                            >
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                Orders
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="bookings">
                            {bookings.length === 0 ? (
                                <GlassCard className="p-12 text-center">
                                    <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold text-white mb-2">No bookings yet</h3>
                                    <p className="text-white/60">Book a service to see your appointments here.</p>
                                </GlassCard>
                            ) : (
                                <div className="space-y-4">
                                    {bookings.map((booking, i) => (
                                        <BookingCard
                                            key={booking.id}
                                            booking={booking}
                                            userEmail={user.email}
                                            index={i}
                                        />
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="orders">
                            {orders.length === 0 ? (
                                <GlassCard className="p-12 text-center">
                                    <ShoppingBag className="w-16 h-16 text-white/20 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold text-white mb-2">No orders yet</h3>
                                    <p className="text-white/60">Start shopping to see your orders here.</p>
                                </GlassCard>
                            ) : (
                                <div className="space-y-4">
                                    {orders.map((order, i) => (
                                        <OrderCard key={order.id} order={order} index={i} statusColors={statusColors} />
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </section>

            <Footer />
        </div>
    );
}