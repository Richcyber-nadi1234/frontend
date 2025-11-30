import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, startOfDay, endOfDay, isWithinInterval, parseISO } from 'date-fns';
import { Search, Eye, Calendar, User, Scissors, Sparkles, Edit } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';

export default function AdminBookings() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [brandFilter, setBrandFilter] = useState('all');
    const [stylistFilter, setStylistFilter] = useState('all');
    const [serviceFilter, setServiceFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const { data: bookings = [], isLoading } = useQuery({
        queryKey: ['admin-bookings'],
        queryFn: () => base44.entities.Booking.list('-created_date', 500),
    });

    const { data: staff = [] } = useQuery({
        queryKey: ['admin-staff-list'],
        queryFn: () => base44.entities.Staff.list('-name', 100),
    });

    const { data: services = [] } = useQuery({
        queryKey: ['admin-services-list'],
        queryFn: () => base44.entities.Service.list('-name', 100),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-bookings']);
            toast.success('Booking updated');
            setDetailsOpen(false);
        },
    });

    const filteredBookings = bookings.filter(b => {
        const matchesSearch =
            b.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
            b.customer_email?.toLowerCase().includes(search.toLowerCase()) ||
            b.customer_phone?.includes(search) ||
            b.service_name?.toLowerCase().includes(search.toLowerCase()) ||
            b.staff_name?.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
        const matchesBrand = brandFilter === 'all' || b.brand === brandFilter;
        const matchesStylist = stylistFilter === 'all' || b.staff_id === stylistFilter;
        const matchesService = serviceFilter === 'all' || b.service_id === serviceFilter;
        const matchesDate = !dateFilter || b.date === dateFilter;
        return matchesSearch && matchesStatus && matchesBrand && matchesStylist && matchesService && matchesDate;
    });

    const openDetails = (booking) => {
        setSelectedBooking({ ...booking });
        setDetailsOpen(true);
    };

    const updateStatus = (id, status) => {
        updateMutation.mutate({ id, data: { status } });
    };

    const assignStylist = (staffMember) => {
        if (selectedBooking) {
            updateMutation.mutate({
                id: selectedBooking.id,
                data: { staff_id: staffMember.id, staff_name: staffMember.name }
            });
        }
    };

    const statusColors = {
        pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        in_progress: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        completed: 'bg-green-500/20 text-green-400 border-green-500/30',
        cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const brandColors = {
        sneaker_studio: 'bg-yellow-500/20 text-yellow-400',
        afrostyle_salon: 'bg-orange-500/20 text-orange-400',
    };

    // Stats
    const stats = {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        today: bookings.filter(b => b.date === format(new Date(), 'yyyy-MM-dd')).length,
        completed: bookings.filter(b => b.status === 'completed').length,
        revenue: bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.total_price || 0), 0)
    };

    // Unique stylists from staff
    const stylists = staff.filter(s => ['stylist', 'cleaner'].includes(s.role));

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Booking Management</h1>
                        <p className="text-white/60">View and manage all service appointments</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Total Bookings</p>
                        <p className="text-2xl font-bold text-white">{stats.total}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Pending</p>
                        <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Today</p>
                        <p className="text-2xl font-bold text-blue-400">{stats.today}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Completed</p>
                        <p className="text-2xl font-bold text-green-400">{stats.completed}</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <p className="text-white/60 text-sm">Revenue</p>
                        <p className="text-2xl font-bold text-yellow-500">₵{stats.revenue.toLocaleString()}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <Input
                            placeholder="Search by customer, service, stylist..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-12 bg-white/5 border-white/10 text-white"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-36 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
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
                            <SelectItem value="afrostyle_salon">AfroStyle Salon</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={stylistFilter} onValueChange={setStylistFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Stylist" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Stylists</SelectItem>
                            {stylists.map(s => (
                                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={serviceFilter} onValueChange={setServiceFilter}>
                        <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Service" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-white/10">
                            <SelectItem value="all">All Services</SelectItem>
                            {services.map(s => (
                                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="w-40 bg-white/5 border-white/10 text-white"
                    />
                    {dateFilter && (
                        <button
                            onClick={() => setDateFilter('')}
                            className="text-white/60 hover:text-white text-sm"
                        >
                            Clear date
                        </button>
                    )}
                </div>

                {/* Bookings Table */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-white/60 font-medium">Customer</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Service</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Stylist</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Date & Time</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Status</th>
                                    <th className="text-left p-4 text-white/60 font-medium">Price</th>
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
                                ) : filteredBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-white/40">No bookings found</td>
                                    </tr>
                                ) : (
                                    filteredBookings.map((booking) => (
                                        <tr key={booking.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="p-4">
                                                <div>
                                                    <p className="text-white font-medium">{booking.customer_name}</p>
                                                    <p className="text-white/40 text-sm">{booking.customer_phone}</p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    {booking.brand === 'afrostyle_salon' ? (
                                                        <Scissors className="w-4 h-4 text-yellow-500" />
                                                    ) : (
                                                        <Sparkles className="w-4 h-4 text-yellow-500" />
                                                    )}
                                                    <span className="text-white">{booking.service_name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <User className="w-4 h-4 text-white/40" />
                                                    <span className="text-white">{booking.staff_name || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-white">
                                                    <Calendar className="w-4 h-4 text-white/40" />
                                                    {booking.date} at {booking.time_slot}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <Select
                                                    value={booking.status}
                                                    onValueChange={(v) => updateStatus(booking.id, v)}
                                                >
                                                    <SelectTrigger className={`w-32 border ${statusColors[booking.status]}`}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-zinc-800 border-white/10">
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                                        <SelectItem value="completed">Completed</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                            <td className="p-4 text-yellow-500 font-bold">₵{booking.total_price}</td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => openDetails(booking)}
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
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Booking Details</DialogTitle>
                        </DialogHeader>

                        {selectedBooking && (
                            <div className="space-y-6 py-4">
                                {/* Customer Info */}
                                <div className="bg-white/5 rounded-xl p-4">
                                    <h4 className="text-white font-semibold mb-3">Customer</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-white/60 text-sm">Name</p>
                                            <p className="text-white font-medium">{selectedBooking.customer_name}</p>
                                        </div>
                                        <div>
                                            <p className="text-white/60 text-sm">Phone</p>
                                            <p className="text-white font-medium">{selectedBooking.customer_phone}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-white/60 text-sm">Email</p>
                                            <p className="text-white font-medium">{selectedBooking.customer_email}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Service Info */}
                                <div className="bg-white/5 rounded-xl p-4">
                                    <h4 className="text-white font-semibold mb-3">Service Details</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-white/60 text-sm">Service</p>
                                            <p className="text-white font-medium">{selectedBooking.service_name}</p>
                                        </div>
                                        <div>
                                            <p className="text-white/60 text-sm">Date & Time</p>
                                            <p className="text-white font-medium">{selectedBooking.date} at {selectedBooking.time_slot}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Assign Stylist */}
                                <div className="bg-white/5 rounded-xl p-4">
                                    <h4 className="text-white font-semibold mb-3">Assign Stylist</h4>
                                    <p className="text-white/60 text-sm mb-2">Current: {selectedBooking.staff_name || 'Not assigned'}</p>
                                    <Select
                                        value={selectedBooking.staff_id || ''}
                                        onValueChange={(v) => {
                                            const s = stylists.find(st => st.id === v);
                                            if (s) assignStylist(s);
                                        }}
                                    >
                                        <SelectTrigger className="bg-white/5 border-white/10">
                                            <SelectValue placeholder="Select stylist" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-zinc-800 border-white/10">
                                            {stylists.map(s => (
                                                <SelectItem key={s.id} value={s.id}>{s.name} ({s.role})</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {selectedBooking.notes && (
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <h4 className="text-white font-semibold mb-2">Notes</h4>
                                        <p className="text-white/80">{selectedBooking.notes}</p>
                                    </div>
                                )}

                                {selectedBooking.sneaker_photos?.length > 0 && (
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <h4 className="text-white font-semibold mb-2">Sneaker Photos</h4>
                                        <div className="flex gap-2 flex-wrap">
                                            {selectedBooking.sneaker_photos.map((photo, i) => (
                                                <img key={i} src={photo} alt="" className="w-20 h-20 object-cover rounded-lg" />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {selectedBooking.pickup_option && (
                                    <div className="bg-white/5 rounded-xl p-4">
                                        <p className="text-white/60 text-sm">Pickup Option</p>
                                        <p className="text-white font-medium capitalize">{selectedBooking.pickup_option}</p>
                                    </div>
                                )}

                                {/* Modification Request */}
                                {selectedBooking.modification_requested && selectedBooking.modification_request && (
                                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                                        <h4 className="text-blue-400 font-semibold mb-3 flex items-center gap-2">
                                            <Edit className="w-4 h-4" />
                                            Modification Request (Pending)
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-white/60">New Date</p>
                                                <p className="text-white">{selectedBooking.modification_request.new_date}</p>
                                            </div>
                                            <div>
                                                <p className="text-white/60">New Time</p>
                                                <p className="text-white">{selectedBooking.modification_request.new_time_slot}</p>
                                            </div>
                                            {selectedBooking.modification_request.new_staff_name && (
                                                <div>
                                                    <p className="text-white/60">New Stylist</p>
                                                    <p className="text-white">{selectedBooking.modification_request.new_staff_name}</p>
                                                </div>
                                            )}
                                            {selectedBooking.modification_request.reason && (
                                                <div className="col-span-2">
                                                    <p className="text-white/60">Reason</p>
                                                    <p className="text-white">{selectedBooking.modification_request.reason}</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2 mt-4">
                                            <AnimatedButton
                                                size="sm"
                                                onClick={() => {
                                                    updateMutation.mutate({
                                                        id: selectedBooking.id,
                                                        data: {
                                                            staff_id: selectedBooking.modification_request.new_staff_id || selectedBooking.staff_id,
                                                            staff_name: selectedBooking.modification_request.new_staff_name || selectedBooking.staff_name,
                                                            date: selectedBooking.modification_request.new_date,
                                                            time_slot: selectedBooking.modification_request.new_time_slot,
                                                            modification_requested: false,
                                                            modification_request: { ...selectedBooking.modification_request, status: 'approved' }
                                                        }
                                                    });
                                                }}
                                            >
                                                Approve
                                            </AnimatedButton>
                                            <AnimatedButton
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-400"
                                                onClick={() => {
                                                    updateMutation.mutate({
                                                        id: selectedBooking.id,
                                                        data: {
                                                            modification_requested: false,
                                                            modification_request: { ...selectedBooking.modification_request, status: 'rejected' }
                                                        }
                                                    });
                                                }}
                                            >
                                                Reject
                                            </AnimatedButton>
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-white/10">
                                    <div className="flex justify-between items-center">
                                        <span className="text-white/60">Total Price</span>
                                        <span className="text-2xl font-bold text-yellow-500">₵{selectedBooking.total_price}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}