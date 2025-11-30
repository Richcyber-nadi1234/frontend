import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import {
    DollarSign,
    ShoppingCart,
    Calendar,
    Users,
    Package,
    TrendingUp,
    ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from 'recharts';
import AdminSidebar from '@/components/admin/AdminSidebar';
import StatCard from '@/components/admin/StatCard';
import GlassCard from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const u = await base44.auth.me();
                setUser(u);
            } catch (e) { }
        };
        loadUser();
    }, []);

    const { data: orders = [] } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: () => base44.entities.Order.list('-created_date', 100),
    });

    const { data: bookings = [] } = useQuery({
        queryKey: ['admin-bookings'],
        queryFn: () => base44.entities.Booking.list('-created_date', 100),
    });

    const { data: products = [] } = useQuery({
        queryKey: ['admin-products'],
        queryFn: () => base44.entities.Product.list('-created_date', 100),
    });

    // Calculate stats
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0) +
        bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.total_price || 0), 0);

    const todaysOrders = orders.filter(o =>
        new Date(o.created_date) >= startOfDay(new Date())
    ).length;

    const todaysBookings = bookings.filter(b =>
        new Date(b.created_date) >= startOfDay(new Date())
    ).length;

    const lowStockProducts = products.filter(p => p.stock <= 5).length;

    // Chart data
    const last7Days = [...Array(7)].map((_, i) => {
        const date = subDays(new Date(), 6 - i);
        const dayOrders = orders.filter(o =>
            format(new Date(o.created_date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
        const dayBookings = bookings.filter(b =>
            format(new Date(b.created_date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
        return {
            date: format(date, 'EEE'),
            orders: dayOrders.reduce((sum, o) => sum + (o.total || 0), 0),
            bookings: dayBookings.reduce((sum, b) => sum + (b.total_price || 0), 0),
        };
    });

    const brandRevenue = [
        { name: 'Sneaker Studio', value: orders.filter(o => o.brand === 'sneaker_studio').reduce((s, o) => s + (o.total || 0), 0), color: '#FFD700' },
        { name: 'AfroStyle', value: bookings.filter(b => b.brand === 'afrostyle_salon').reduce((s, b) => s + (b.total_price || 0), 0), color: '#A855F7' },
        { name: 'UrbanWear', value: orders.filter(o => o.brand === 'urbanwear').reduce((s, o) => s + (o.total || 0), 0), color: '#3B82F6' },
    ];

    const statusColors = {
        pending: 'bg-yellow-500/20 text-yellow-400',
        confirmed: 'bg-blue-500/20 text-blue-400',
        processing: 'bg-purple-500/20 text-purple-400',
        completed: 'bg-green-500/20 text-green-400',
        delivered: 'bg-green-500/20 text-green-400',
        cancelled: 'bg-red-500/20 text-red-400',
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                        <p className="text-white/60">Welcome back, {user?.full_name || 'Admin'}</p>
                    </div>
                    <div className="text-white/60 text-sm">
                        {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        title="Total Revenue"
                        value={`₵${totalRevenue.toLocaleString()}`}
                        icon={DollarSign}
                        trend="up"
                        trendValue="+12.5%"
                        color="yellow"
                        delay={0}
                    />
                    <StatCard
                        title="Today's Orders"
                        value={todaysOrders}
                        icon={ShoppingCart}
                        trend="up"
                        trendValue="+8.2%"
                        color="blue"
                        delay={0.1}
                    />
                    <StatCard
                        title="Today's Bookings"
                        value={todaysBookings}
                        icon={Calendar}
                        trend="up"
                        trendValue="+15.3%"
                        color="purple"
                        delay={0.2}
                    />
                    <StatCard
                        title="Low Stock Items"
                        value={lowStockProducts}
                        icon={Package}
                        color="red"
                        delay={0.3}
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Revenue Chart */}
                    <div className="lg:col-span-2 bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Revenue Overview</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={last7Days}>
                                <defs>
                                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#FFD700" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="date" stroke="#666" />
                                <YAxis stroke="#666" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                                    labelStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="orders" stroke="#FFD700" fillOpacity={1} fill="url(#colorOrders)" name="Product Sales" />
                                <Area type="monotone" dataKey="bookings" stroke="#A855F7" fillOpacity={1} fill="url(#colorBookings)" name="Service Bookings" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Brand Distribution */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Revenue by Brand</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={brandRevenue}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {brandRevenue.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                                    formatter={(value) => `₵${value.toLocaleString()}`}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 mt-4">
                            {brandRevenue.map((item, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-white/60 text-sm">{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Orders */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white">Recent Orders</h3>
                            <Link to={createPageUrl('AdminOrders')} className="text-yellow-500 text-sm flex items-center gap-1 hover:underline">
                                View All <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {orders.slice(0, 5).map((order) => (
                                <div key={order.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div>
                                        <p className="text-white font-medium">{order.customer_name}</p>
                                        <p className="text-white/60 text-sm">{order.items?.length || 0} items</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-yellow-500 font-bold">₵{order.total}</p>
                                        <Badge className={statusColors[order.status]}>{order.status}</Badge>
                                    </div>
                                </div>
                            ))}
                            {orders.length === 0 && (
                                <p className="text-white/40 text-center py-8">No orders yet</p>
                            )}
                        </div>
                    </div>

                    {/* Recent Bookings */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white">Recent Bookings</h3>
                            <Link to={createPageUrl('AdminBookings')} className="text-purple-400 text-sm flex items-center gap-1 hover:underline">
                                View All <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {bookings.slice(0, 5).map((booking) => (
                                <div key={booking.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div>
                                        <p className="text-white font-medium">{booking.customer_name}</p>
                                        <p className="text-white/60 text-sm">{booking.service_name}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-white/60 text-sm">{booking.date} {booking.time_slot}</p>
                                        <Badge className={statusColors[booking.status]}>{booking.status}</Badge>
                                    </div>
                                </div>
                            ))}
                            {bookings.length === 0 && (
                                <p className="text-white/40 text-center py-8">No bookings yet</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}