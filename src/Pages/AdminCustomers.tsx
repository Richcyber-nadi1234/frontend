import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Search, Users, ShoppingBag, Calendar, Star, Mail, Phone, TrendingUp, Crown, Eye, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminSidebar from '@/components/admin/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

export default function AdminCustomers() {
    const [search, setSearch] = useState('');
    const [tierFilter, setTierFilter] = useState('all');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const { data: orders = [] } = useQuery({
        queryKey: ['all-orders-crm'],
        queryFn: () => base44.entities.Order.list('-created_date', 1000),
    });

    const { data: bookings = [] } = useQuery({
        queryKey: ['all-bookings-crm'],
        queryFn: () => base44.entities.Booking.list('-created_date', 1000),
    });

    const { data: users = [] } = useQuery({
        queryKey: ['all-users'],
        queryFn: () => base44.entities.User.list('-created_date', 500),
    });

    // Build customer profiles from orders and bookings
    const customers = useMemo(() => {
        const customerMap = {};

        // Process orders
        orders.forEach(order => {
            const email = order.customer_email;
            if (!email) return;

            if (!customerMap[email]) {
                customerMap[email] = {
                    email,
                    name: order.customer_name,
                    phone: order.customer_phone,
                    orders: [],
                    bookings: [],
                    totalSpent: 0,
                    orderCount: 0,
                    bookingCount: 0,
                    firstPurchase: order.created_date,
                    lastActivity: order.created_date,
                };
            }

            customerMap[email].orders.push(order);
            customerMap[email].totalSpent += order.total || 0;
            customerMap[email].orderCount++;

            if (order.created_date > customerMap[email].lastActivity) {
                customerMap[email].lastActivity = order.created_date;
            }
            if (order.created_date < customerMap[email].firstPurchase) {
                customerMap[email].firstPurchase = order.created_date;
            }
        });

        // Process bookings
        bookings.forEach(booking => {
            const email = booking.customer_email;
            if (!email) return;

            if (!customerMap[email]) {
                customerMap[email] = {
                    email,
                    name: booking.customer_name,
                    phone: booking.customer_phone,
                    orders: [],
                    bookings: [],
                    totalSpent: 0,
                    orderCount: 0,
                    bookingCount: 0,
                    firstPurchase: booking.created_date,
                    lastActivity: booking.created_date,
                };
            }

            customerMap[email].bookings.push(booking);
            if (booking.status === 'completed') {
                customerMap[email].totalSpent += booking.total_price || 0;
            }
            customerMap[email].bookingCount++;

            if (booking.created_date > customerMap[email].lastActivity) {
                customerMap[email].lastActivity = booking.created_date;
            }
        });

        // Calculate loyalty tier
        return Object.values(customerMap).map(customer => {
            let tier = 'bronze';
            if (customer.totalSpent >= 5000) tier = 'gold';
            else if (customer.totalSpent >= 2000) tier = 'silver';

            const avgOrderValue = customer.orderCount > 0
                ? customer.totalSpent / (customer.orderCount + customer.bookingCount)
                : 0;

            return {
                ...customer,
                tier,
                avgOrderValue,
                user: users.find(u => u.email === customer.email)
            };
        });
    }, [orders, bookings, users]);

    const filteredCustomers = customers.filter(c => {
        const matchesSearch =
            c.name?.toLowerCase().includes(search.toLowerCase()) ||
            c.email?.toLowerCase().includes(search.toLowerCase()) ||
            c.phone?.includes(search);
        const matchesTier = tierFilter === 'all' || c.tier === tierFilter;
        return matchesSearch && matchesTier;
    }).sort((a, b) => b.totalSpent - a.totalSpent);

    const stats = useMemo(() => ({
        total: customers.length,
        gold: customers.filter(c => c.tier === 'gold').length,
        silver: customers.filter(c => c.tier === 'silver').length,
        bronze: customers.filter(c => c.tier === 'bronze').length,
        totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
        avgLifetimeValue: customers.length > 0
            ? customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length
            : 0
    }), [customers]);

    const tierColors = {
        gold: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        silver: 'bg-gray-400/20 text-gray-300 border-gray-400/30',
        bronze: 'bg-orange-700/20 text-orange-400 border-orange-700/30',
    };

    const tierIcons = {
        gold: '👑',
        silver: '🥈',
        bronze: '🥉',
    };

    const sendEmail = async (customer) => {
        toast.success(`Email composer opened for ${customer.email}`);
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Customer Management</h1>
                        <p className="text-white/60">CRM with loyalty tiers and purchase history</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Users className="w-5 h-5 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-white">{stats.total}</p>
                        <p className="text-white/60 text-sm">Total Customers</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <span className="text-xl mb-2 block">👑</span>
                        <p className="text-2xl font-bold text-yellow-400">{stats.gold}</p>
                        <p className="text-white/60 text-sm">Gold Members</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <span className="text-xl mb-2 block">🥈</span>
                        <p className="text-2xl font-bold text-gray-300">{stats.silver}</p>
                        <p className="text-white/60 text-sm">Silver Members</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <span className="text-xl mb-2 block">🥉</span>
                        <p className="text-2xl font-bold text-orange-400">{stats.bronze}</p>
                        <p className="text-white/60 text-sm">Bronze Members</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <TrendingUp className="w-5 h-5 text-green-500 mb-2" />
                        <p className="text-2xl font-bold text-green-400">₵{stats.totalRevenue.toLocaleString()}</p>
                        <p className="text-white/60 text-sm">Total Revenue</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Star className="w-5 h-5 text-purple-500 mb-2" />
                        <p className="text-2xl font-bold text-purple-400">₵{stats.avgLifetimeValue.toFixed(0)}</p>
                        <p className="text-white/60 text-sm">Avg. Lifetime Value</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <Input
                            placeholder="Search customers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-12 bg-white/5 border-white/10 text-white"
                        />
                    </div>
                    <Select value={tierFilter} onValueChange={setTierFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Tier" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Tiers</SelectItem>
                            <SelectItem value="gold">👑 Gold</SelectItem>
                            <SelectItem value="silver">🥈 Silver</SelectItem>
                            <SelectItem value="bronze">🥉 Bronze</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Customers Table */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-white/60 font-medium">Customer</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Tier</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Orders</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Bookings</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Total Spent</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Avg. Order</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Last Activity</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-white/40">No customers found</td>
                                    </tr>
                                ) : (
                                    filteredCustomers.map((customer) => (
                                        <tr key={customer.email} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 font-bold">
                                                        {customer.name?.[0]?.toUpperCase() || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium">{customer.name || 'Unknown'}</p>
                                                        <p className="text-white/40 text-sm">{customer.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <Badge className={tierColors[customer.tier]}>
                                                    {tierIcons[customer.tier]} {customer.tier}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-white">{customer.orderCount}</td>
                                            <td className="p-4 text-white">{customer.bookingCount}</td>
                                            <td className="p-4 text-yellow-500 font-bold">₵{customer.totalSpent.toLocaleString()}</td>
                                            <td className="p-4 text-white">₵{customer.avgOrderValue.toFixed(0)}</td>
                                            <td className="p-4 text-white/60">
                                                {customer.lastActivity && format(new Date(customer.lastActivity), 'MMM d, yyyy')}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => { setSelectedCustomer(customer); setDetailsOpen(true); }}
                                                        className="p-2 text-white/40 hover:text-white transition-colors"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => sendEmail(customer)}
                                                        className="p-2 text-white/40 hover:text-yellow-500 transition-colors"
                                                    >
                                                        <Mail className="w-4 h-4" />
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

                {/* Customer Detail Dialog */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Customer Profile</DialogTitle>
                        </DialogHeader>

                        {selectedCustomer && (
                            <div className="py-4">
                                {/* Customer Header */}
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-2xl font-bold text-black">
                                        {selectedCustomer.name?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-xl font-bold text-white">{selectedCustomer.name}</h3>
                                            <Badge className={tierColors[selectedCustomer.tier]}>
                                                {tierIcons[selectedCustomer.tier]} {selectedCustomer.tier}
                                            </Badge>
                                        </div>
                                        <div className="flex gap-4 mt-1 text-white/60 text-sm">
                                            <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {selectedCustomer.email}</span>
                                            {selectedCustomer.phone && (
                                                <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {selectedCustomer.phone}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="grid grid-cols-4 gap-4 mb-6">
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-bold text-yellow-500">₵{selectedCustomer.totalSpent.toLocaleString()}</p>
                                        <p className="text-white/60 text-sm">Total Spent</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-bold text-white">{selectedCustomer.orderCount}</p>
                                        <p className="text-white/60 text-sm">Orders</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-bold text-white">{selectedCustomer.bookingCount}</p>
                                        <p className="text-white/60 text-sm">Bookings</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-bold text-white">₵{selectedCustomer.avgOrderValue.toFixed(0)}</p>
                                        <p className="text-white/60 text-sm">Avg. Order</p>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <Tabs defaultValue="orders" className="w-full">
                                    <TabsList className="bg-white/5 p-1 rounded-xl mb-4">
                                        <TabsTrigger value="orders" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                            Orders ({selectedCustomer.orders.length})
                                        </TabsTrigger>
                                        <TabsTrigger value="bookings" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                            Bookings ({selectedCustomer.bookings.length})
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="orders">
                                        <div className="space-y-2 max-h-60 overflow-y-auto">
                                            {selectedCustomer.orders.length === 0 ? (
                                                <p className="text-white/40 text-center py-4">No orders yet</p>
                                            ) : (
                                                selectedCustomer.orders.map((order) => (
                                                    <div key={order.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                                        <div>
                                                            <p className="text-white font-medium">#{order.id?.slice(-8)}</p>
                                                            <p className="text-white/60 text-sm">{order.items?.length || 0} items</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-yellow-500 font-bold">₵{order.total}</p>
                                                            <p className="text-white/60 text-sm">{order.created_date && format(new Date(order.created_date), 'MMM d')}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="bookings">
                                        <div className="space-y-2 max-h-60 overflow-y-auto">
                                            {selectedCustomer.bookings.length === 0 ? (
                                                <p className="text-white/40 text-center py-4">No bookings yet</p>
                                            ) : (
                                                selectedCustomer.bookings.map((booking) => (
                                                    <div key={booking.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                                        <div>
                                                            <p className="text-white font-medium">{booking.service_name}</p>
                                                            <p className="text-white/60 text-sm">{booking.date} at {booking.time_slot}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <Badge className={booking.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}>
                                                                {booking.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                {/* Loyalty Progress */}
                                {selectedCustomer.tier !== 'gold' && (
                                    <div className="mt-6 bg-white/5 rounded-xl p-4">
                                        <p className="text-white font-medium mb-2">Loyalty Progress</p>
                                        <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                                            <div
                                                className="bg-yellow-500 h-2 rounded-full transition-all"
                                                style={{
                                                    width: `${Math.min(100, (selectedCustomer.totalSpent / (selectedCustomer.tier === 'bronze' ? 2000 : 5000)) * 100)}%`
                                                }}
                                            />
                                        </div>
                                        <p className="text-white/60 text-sm">
                                            ₵{(selectedCustomer.tier === 'bronze' ? 2000 : 5000) - selectedCustomer.totalSpent} more to reach {selectedCustomer.tier === 'bronze' ? 'Silver' : 'Gold'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}