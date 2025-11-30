/**
 * Create a page URL for routing
 * @param pageName - Name of the page
 * @returns URL path
 */
export function createPageUrl(pageName: string): string {
    const routes: Record<string, string> = {
        Home: '/',
        SneakerShop: '/sneakers/shop',
        SneakerServices: '/sneakers/services',
        SneakerBooking: '/sneakers/booking',
        UrbanwearShop: '/urbanwear',
        SalonServices: '/salon/services',
        SalonStylists: '/salon/stylists',
        SalonBooking: '/salon/booking',
        Cart: '/cart',
        Checkout: '/checkout',
        Wishlist: '/wishlist',
        Profile: '/profile',
        Blog: '/blog',
        ProductDetail: '/product',
        ContentPage: '/content',
        AdminDashboard: '/admin/dashboard',
        AdminAnalytics: '/admin/analytics',
        AdminProducts: '/admin/products',
        AdminInventory: '/admin/inventory',
        AdminOrders: '/admin/orders',
        AdminBookings: '/admin/bookings',
        AdminCustomers: '/admin/customers',
        AdminStaff: '/admin/staff',
        AdminServices: '/admin/services',
        AdminContent: '/admin/content',
    };

    return routes[pageName] || '/';
}

/**
 * Format currency in GHS
 * @param amount - Amount to format
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number): string {
    return `₵${amount.toFixed(2)}`;
}

/**
 * Generate a unique ID
 * @returns Unique ID string
 */
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
