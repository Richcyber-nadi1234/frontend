import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, subDays, subMonths, startOfWeek, endOfWeek, eachDayOfInterval, eachWeekOfInterval } from 'date-fns';
import { TrendingUp, TrendingDown, Package, Users, Clock, ShoppingBag, Calendar, DollarSign } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, Legend
} from 'recharts';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Badge } from '@/components/ui/badge';

const COLORS = ['#FFD700', '#A855F7', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function AdminAnalytics() {
    const [period, setPeriod] = useState('7days');

    const { data: orders = [] } = useQuery({
        queryKey: ['analytics-orders'],
        queryFn: () => base44.entities.Order.list('-created_date', 500),
    });

    const { data: bookings = [] } = useQuery({
        queryKey: ['analytics-bookings'],
        queryFn: () => base44.entities.Booking.list('-created_date', 500),
    });

    const { data: products = [] } = useQuery({
        queryKey: ['analytics-products'],
        queryFn: () => base44.entities.Product.list('-created_date', 200),
    });

    const { data: services = [] } = useQuery({
        queryKey: ['analytics-services'],
        queryFn: () => base44.entities.Service.list('-created_date', 100),
    });

    // Date range based on period
    const dateRange = useMemo(() => {
        const end = new Date();
        let start;
        if (period === '7days') start = subDays(end, 7);
        else if (period === '30days') start = subDays(end, 30);
        else if (period === '3months') start = subMonths(end, 3);
        else start = subMonths(end, 12);
        return { start, end };
    }, [period]);

    // Filter data by date range
    const filteredOrders = orders.filter(o => new Date(o.created_date) >= dateRange.start);
    const filteredBookings = bookings.filter(b => new Date(b.created_date) >= dateRange.start);

    // Calculate KPIs
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.total || 0), 0) +
        filteredBookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.total_price || 0), 0);

    const avgOrderValue = filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0;
    const completedOrders = filteredOrders.filter(o => o.status === 'delivered').length;
    const orderFulfillmentRate = filteredOrders.length > 0 ? (completedOrders / filteredOrders.length * 100).toFixed(1) : 0;

    // Sales trend data
    const salesTrend = useMemo(() => {
        const days = period === '7days' ? 7 : period === '30days' ? 30 : period === '3months' ? 12 : 12;
        const interval = period === '3months' || period === '12months' ? 'week' : 'day';

        if (interval === 'day') {
            return [...Array(days)].map((_, i) => {
                const date = subDays(new Date(), days - 1 - i);
                const dayOrders = filteredOrders.filter(o =>
                    format(new Date(o.created_date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                );
                const dayBookings = filteredBookings.filter(b =>
                    format(new Date(b.created_date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                );
                return {
                    date: format(date, days > 7 ? 'MMM d' : 'EEE'),
                    sales: dayOrders.reduce((sum, o) => sum + (o.total || 0), 0),
                    bookings: dayBookings.reduce((sum, b) => sum + (b.total_price || 0), 0),
                    orders: dayOrders.length,
                };
            });
        }

        const weeks = eachWeekOfInterval({ start: dateRange.start, end: dateRange.end });
        return weeks.slice(-12).map(weekStart => {
            const weekEnd = endOfWeek(weekStart);
            const weekOrders = filteredOrders.filter(o => {
                const d = new Date(o.created_date);
                return d >= weekStart && d <= weekEnd;
            });
            const weekBookings = filteredBookings.filter(b => {
                const d = new Date(b.created_date);
                return d >= weekStart && d <= weekEnd;
            });
            return {
                date: format(weekStart, 'MMM d'),
                sales: weekOrders.reduce((sum, o) => sum + (o.total || 0), 0),
                bookings: weekBookings.reduce((sum, b) => sum + (b.total_price || 0), 0),
                orders: weekOrders.length,
            };
        });
    }, [filteredOrders, filteredBookings, period, dateRange]);

    // Popular products
    const popularProducts = useMemo(() => {
        const productSales = {};
        filteredOrders.forEach(order => {
            order.items?.forEach(item => {
                if (!productSales[item.product_id]) {
                    productSales[item.product_id] = { name: item.product_name, sales: 0, revenue: 0 };
                }
                productSales[item.product_id].sales += item.quantity || 1;
                productSales[item.product_id].revenue += item.price || 0;
            });
        });
        return Object.values(productSales).sort((a, b) => b.sales - a.sales).slice(0, 10);
    }, [filteredOrders]);

    // Popular services
    const popularServices = useMemo(() => {
        const serviceCounts = {};
        filteredBookings.forEach(b => {
            if (!serviceCounts[b.service_name]) {
                serviceCounts[b.service_name] = { name: b.service_name, count: 0, revenue: 0 };
            }
            serviceCounts[b.service_name].count++;
            serviceCounts[b.service_name].revenue += b.total_price || 0;
        });
        return Object.values(serviceCounts).sort((a, b) => b.count - a.count).slice(0, 5);
    }, [filteredBookings]);

    // Booking patterns (by hour)
    const bookingPatterns = useMemo(() => {
        const hours = {};
        filteredBookings.forEach(b => {
            const hour = b.time_slot?.split(':')[0] || '10';
            if (!hours[hour]) hours[hour] = 0;
            hours[hour]++;
        });
        return Object.entries(hours).map(([hour, count]) => ({
            hour: `${hour}:00`,
            bookings: count
        })).sort((a, b) => parseInt(a.hour) - parseInt(b.hour));
    }, [filteredBookings]);

    // Revenue by brand
    const brandRevenue = [
        { name: 'Sneakers', value: filteredOrders.filter(o => o.brand === 'sneaker_studio').reduce((s, o) => s + (o.total || 0), 0) },
        { name: 'Salon', value: filteredBookings.filter(b => b.brand === 'afrostyle_salon').reduce((s, b) => s + (b.total_price || 0), 0) },
        { name: 'Fashion', value: filteredOrders.filter(o => o.brand === 'urbanwear').reduce((s, o) => s + (o.total || 0), 0) },
    ].filter(b => b.value > 0);

    // Order status distribution
    const orderStatuses = useMemo(() => {
        const statuses = {};
        filteredOrders.forEach(o => {
            statuses[o.status] = (statuses[o.status] || 0) + 1;
        });
        return Object.entries(statuses).map(([status, count]) => ({ status, count }));
    }, [filteredOrders]);

    // Customer demographics (unique customers)
    const customerStats = useMemo(() => {
        const customers = new Set(filteredOrders.map(o => o.customer_email));
        const repeatCustomers = filteredOrders.reduce((acc, o) => {
            acc[o.customer_email] = (acc[o.customer_email] || 0) + 1;
            return acc;
        }, {});
        const repeatCount = Object.values(repeatCustomers).filter(c => c > 1).length;
        return {
            total: customers.size,
            repeat: repeatCount,
            repeatRate: customers.size > 0 ? ((repeatCount / customers.size) * 100).toFixed(1) : 0
        };
    }, [filteredOrders]);

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
                        <p className="text-white/60">Business performance insights</p>
                    </div>
                    <Select value={period} onValueChange={setPeriod}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="7days">Last 7 Days</SelectItem>
                            <SelectItem value="30days">Last 30 Days</SelectItem>
                            <SelectItem value="3months">Last 3 Months</SelectItem>
                            <SelectItem value="12months">Last 12 Months</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-white/60 mb-2">
                            <DollarSign className="w-4 h-4" /> Total Revenue
                        </div>
                        <p className="text-2xl font-bold text-yellow-500">₵{totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-white/60 mb-2">
                            <ShoppingBag className="w-4 h-4" /> Avg Order Value
                        </div>
                        <p className="text-2xl font-bold text-white">₵{avgOrderValue.toFixed(0)}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-white/60 mb-2">
                            <Users className="w-4 h-4" /> Customers
                        </div>
                        <p className="text-2xl font-bold text-white">{customerStats.total}</p>
                        <p className="text-xs text-green-400">{customerStats.repeatRate}% repeat</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-white/60 mb-2">
                            <Clock className="w-4 h-4" /> Fulfillment Rate
                        </div>
                        <p className="text-2xl font-bold text-green-400">{orderFulfillmentRate}%</p>
                    </div>
                </div>

                {/* Sales Trend Chart */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 mb-8">
                    <h3 className="text-lg font-bold text-white mb-6">Sales Trends</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={salesTrend}>
                            <defs>
                                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#FFD700" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="bookingsGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis dataKey="date" stroke="#666" />
                            <YAxis stroke="#666" />
                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }} />
                            <Legend />
                            <Area type="monotone" dataKey="sales" stroke="#FFD700" fillOpacity={1} fill="url(#salesGrad)" name="Product Sales (₵)" />
                            <Area type="monotone" dataKey="bookings" stroke="#A855F7" fillOpacity={1} fill="url(#bookingsGrad)" name="Service Revenue (₵)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Revenue by Brand */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Revenue by Brand</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={brandRevenue} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                                    {brandRevenue.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                                </Pie>
                                <Tooltip formatter={(v) => `₵${v.toLocaleString()}`} contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4">
                            {brandRevenue.map((item, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                    <span className="text-white/60 text-sm">{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Booking Patterns */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Booking Patterns by Hour</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={bookingPatterns}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="hour" stroke="#666" />
                                <YAxis stroke="#666" />
                                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
                                <Bar dataKey="bookings" fill="#A855F7" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Products */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Top Selling Products</h3>
                        <div className="space-y-3">
                            {popularProducts.length === 0 ? (
                                <p className="text-white/40 text-center py-8">No sales data yet</p>
                            ) : popularProducts.map((p, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                        <span className="text-white font-medium">{p.name}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-white">{p.sales} sold</p>
                                        <p className="text-yellow-500 text-sm">₵{p.revenue.toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Services */}
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Popular Services</h3>
                        <div className="space-y-3">
                            {popularServices.length === 0 ? (
                                <p className="text-white/40 text-center py-8">No booking data yet</p>
                            ) : popularServices.map((s, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                        <span className="text-white font-medium">{s.name}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-white">{s.count} bookings</p>
                                        <p className="text-purple-400 text-sm">₵{s.revenue.toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}