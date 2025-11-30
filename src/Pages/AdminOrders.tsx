import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, addDays } from 'date-fns';
import { Search, Eye, Package, Calendar, CreditCard, Truck, MapPin, Navigation } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import OrderTracking from '@/components/order/OrderTracking';
import { toast } from 'sonner';

export default function AdminOrders() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [brandFilter, setBrandFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: () => base44.entities.Order.list('-created_date', 500),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Order.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-orders']);
            toast.success('Order updated');
        },
    });

    const filteredOrders = orders.filter(o => {
        const matchesSearch =
            o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
            o.customer_email?.toLowerCase().includes(search.toLowerCase()) ||
            o.customer_phone?.includes(search) ||
            o.id?.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
        const matchesBrand = brandFilter === 'all' || o.brand === brandFilter;
        const matchesPayment = paymentFilter === 'all' || o.payment_status === paymentFilter;
        return matchesSearch && matchesStatus && matchesBrand && matchesPayment;
    });

    const openDetails = (order) => {
        setSelectedOrder(order);
        setDetailsOpen(true);
    };

    const updateStatus = (id, status) => {
        updateMutation.mutate({ id, data: { status } });
    };

    const updatePaymentStatus = (id, payment_status) => {
        updateMutation.mutate({ id, data: { payment_status } });
    };

    const updateTracking = (trackingData) => {
        updateMutation.mutate({
            id: selectedOrder.id,
            data: {
                ...trackingData,
                tracking_updated: new Date().toISOString()
            }
        });
        setSelectedOrder({ ...selectedOrder, ...trackingData });
    };

    const statusColors = {
        pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        processing: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        ready: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
        shipped: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
        delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
        cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const paymentColors = {
        pending: 'bg-yellow-500/20 text-yellow-400',
        paid: 'bg-green-500/20 text-green-400',
        failed: 'bg-red-500/20 text-red-400',
    };

    const brandColors = {
        sneaker_studio: 'bg-yellow-500/20 text-yellow-400',
        urbanwear: 'bg-blue-500/20 text-blue-400',
    };

    // Stats
    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        revenue: orders.filter(o => o.payment_status === 'paid').reduce((sum, o) => sum + (o.total || 0), 0)
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Order Management</h1>
                        <p className="text-white/60">View and manage all product orders</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Total Orders</p>
                        <p className="text-2xl font-bold text-white">{stats.total}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Pending</p>
                        <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Processing</p>
                        <p className="text-2xl font-bold text-orange-400">{stats.processing}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Delivered</p>
                        <p className="text-2xl font-bold text-green-400">{stats.delivered}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Revenue</p>
                        <p className="text-2xl font-bold text-yellow-500">₵{stats.revenue.toLocaleString()}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <Input
                            placeholder="Search by customer name, email, phone or order ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-12 bg-white/5 border-white/10 text-white"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="ready">Ready</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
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
                    <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Payment" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Payments</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Orders Table */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-white/60 font-medium">Order</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Customer</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Brand</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Items</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Total</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Status</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Payment</th>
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
                                ) : filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-white/40">No orders found</td>
                                    </tr>
                                ) : (
                                    filteredOrders.map((order) => (
                                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="p-4">
                                                <p className="text-white font-medium">#{order.id?.slice(-8)}</p>
                                                <p className="text-white/40 text-sm">
                                                    {order.created_date && format(new Date(order.created_date), 'MMM d, yyyy')}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="text-white font-medium">{order.customer_name}</p>
                                                    <p className="text-white/40 text-sm">{order.customer_phone}</p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <Badge className={brandColors[order.brand]}>
                                                    {order.brand === 'sneaker_studio' ? 'Sneakers' : 'UrbanWear'}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-white">{order.items?.length || 0} items</td>
                                            <td className="p-4 text-yellow-500 font-bold">₵{order.total}</td>
                                            <td className="p-4">
                                                <Select
                                                    value={order.status}
                                                    onValueChange={(v) => updateStatus(order.id, v)}
                                                >
                                                    <SelectTrigger className={`w-32 border ${statusColors[order.status]}`}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-zinc-800 border-white/10">
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="processing">Processing</SelectItem>
                                                        <SelectItem value="ready">Ready</SelectItem>
                                                        <SelectItem value="shipped">Shipped</SelectItem>
                                                        <SelectItem value="delivered">Delivered</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                            <td className="p-4">
                                                <Select
                                                    value={order.payment_status || 'pending'}
                                                    onValueChange={(v) => updatePaymentStatus(order.id, v)}
                                                >
                                                    <SelectTrigger className={`w-28 ${paymentColors[order.payment_status || 'pending']}`}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-zinc-800 border-white/10">
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="paid">Paid</SelectItem>
                                                        <SelectItem value="failed">Failed</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => openDetails(order)}
                                                    className="p-2 text-white/40 hover:text-white transition-colors"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Details Dialog */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-yellow-500" />
                                Order #{selectedOrder?.id?.slice(-8)}
                            </DialogTitle>
                        </DialogHeader>

                        {selectedOrder && (
                            <Tabs defaultValue="details" className="py-4">
                                <TabsList className="bg-white/5 p-1 rounded-xl mb-6">
                                    <TabsTrigger value="details" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                        Details
                                    </TabsTrigger>
                                    <TabsTrigger value="tracking" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-white/60 rounded-lg px-4 py-2">
                                        Tracking
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="details" className="space-y-6">
                                    {/* Customer Info */}
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                                            <span className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">👤</span>
                                            Customer Information
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-white/60 text-sm">Name</p>
                                                <p className="text-white font-medium">{selectedOrder.customer_name}</p>
                                            </div>
                                            <div>
                                                <p className="text-white/60 text-sm">Phone</p>
                                                <p className="text-white font-medium">{selectedOrder.customer_phone}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <p className="text-white/60 text-sm">Email</p>
                                                <p className="text-white font-medium">{selectedOrder.customer_email}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div>
                                        <h4 className="text-white font-semibold mb-3">Order Items</h4>
                                        <div className="space-y-2">
                                            {selectedOrder.items?.map((item, i) => (
                                                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <Package className="w-5 h-5 text-white/40" />
                                                        <div>
                                                            <p className="text-white font-medium">{item.product_name}</p>
                                                            <p className="text-white/40 text-sm">
                                                                {item.size && `Size: ${item.size}`} {item.color && `• ${item.color}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-white">x{item.quantity}</p>
                                                        <p className="text-yellow-500 font-medium">₵{item.price}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div className="pt-4 border-t border-white/10 space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-white/60">Subtotal</span>
                                            <span className="text-white">₵{selectedOrder.subtotal}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-white/60">Delivery Fee</span>
                                            <span className="text-white">₵{selectedOrder.delivery_fee || 0}</span>
                                        </div>
                                        <div className="flex justify-between pt-2 border-t border-white/10">
                                            <span className="text-white font-bold">Total</span>
                                            <span className="text-2xl font-bold text-yellow-500">₵{selectedOrder.total}</span>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="tracking" className="space-y-6">
                                    <OrderTracking order={selectedOrder} />

                                    {/* Update Tracking Form */}
                                    {selectedOrder.status !== 'cancelled' && (
                                        <div className="bg-white/5 rounded-xl p-4">
                                            <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                                                <Navigation className="w-5 h-5 text-yellow-500" />
                                                Update Tracking
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label className="text-white/60">Carrier</Label>
                                                    <Select
                                                        value={selectedOrder.carrier || ''}
                                                        onValueChange={(v) => updateTracking({ carrier: v })}
                                                    >
                                                        <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white">
                                                            <SelectValue placeholder="Select carrier" />
                                                        </SelectTrigger>
                                                        <SelectContent className="bg-zinc-800 border-white/10">
                                                            <SelectItem value="Ghana Post">Ghana Post</SelectItem>
                                                            <SelectItem value="DHL Ghana">DHL Ghana</SelectItem>
                                                            <SelectItem value="FedEx">FedEx</SelectItem>
                                                            <SelectItem value="Local Courier">Local Courier</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div>
                                                    <Label className="text-white/60">Tracking Number</Label>
                                                    <Input
                                                        value={selectedOrder.tracking_number || ''}
                                                        onChange={(e) => setSelectedOrder({ ...selectedOrder, tracking_number: e.target.value })}
                                                        onBlur={(e) => updateTracking({ tracking_number: e.target.value })}
                                                        placeholder="Enter tracking number"
                                                        className="mt-1 bg-white/5 border-white/10 text-white"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="text-white/60">Current Location</Label>
                                                    <Input
                                                        value={selectedOrder.current_location || ''}
                                                        onChange={(e) => setSelectedOrder({ ...selectedOrder, current_location: e.target.value })}
                                                        onBlur={(e) => updateTracking({ current_location: e.target.value })}
                                                        placeholder="e.g. Accra Distribution Center"
                                                        className="mt-1 bg-white/5 border-white/10 text-white"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="text-white/60">Estimated Delivery</Label>
                                                    <Input
                                                        type="date"
                                                        value={selectedOrder.estimated_delivery || ''}
                                                        onChange={(e) => updateTracking({ estimated_delivery: e.target.value })}
                                                        className="mt-1 bg-white/5 border-white/10 text-white"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}