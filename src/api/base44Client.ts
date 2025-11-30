import { Base44Client } from '@base44/client';

// Initialize Base44 Client
const base44 = new Base44Client({
    projectId: process.env.VITE_BASE44_PROJECT_ID || 'your-project-id',
    apiKey: process.env.VITE_BASE44_API_KEY || 'your-api-key',
    environment: process.env.VITE_BASE44_ENV || 'production',
});

// Export configured client
export { base44 };

// Type definitions for entities
export interface Product {
    id: string;
    name: string;
    description: string;
    brand: 'sneaker_studio' | 'urbanwear';
    category: string;
    sneaker_brand?: string;
    price: number;
    original_price?: number;
    images: string[];
    sizes: string[];
    colors: string[];
    stock: number;
    condition: 'new' | 'pre-owned' | 'restored';
    material?: string;
    featured: boolean;
    rating?: number;
    reviews_count?: number;
    specifications?: Record<string, any>;
    created_date: string;
    updated_date: string;
}

export interface Service {
    id: string;
    name: string;
    description: string;
    brand: 'sneaker_studio' | 'afrostyle_salon';
    category: string;
    price: number;
    duration: number;
    image?: string;
    popular: boolean;
    available: boolean;
    requirements?: string[];
    created_date: string;
    updated_date: string;
}

export interface Staff {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    brand: 'afrostyle_salon';
    role: string;
    photo?: string;
    bio?: string;
    specialties: string[];
    available: boolean;
    rating?: number;
    reviews_count?: number;
    schedule?: Record<string, any>;
    created_date: string;
    updated_date: string;
}

export interface Booking {
    id: string;
    booking_number: string;
    brand: 'sneaker_studio' | 'afrostyle_salon';
    service_id: string;
    service_name: string;
    service_price: number;
    staff_id?: string;
    staff_name?: string;
    date: string;
    time_slot: string;
    duration: number;
    customer_email: string;
    customer_name: string;
    customer_phone: string;
    pickup_option?: 'pickup' | 'drop_off';
    pickup_address?: string;
    sneaker_photos?: string[];
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
    payment_status: 'pending' | 'paid' | 'refunded';
    total_price: number;
    notes?: string;
    cancellation_reason?: string;
    cancelled_by?: string;
    cancelled_at?: string;
    modification_requested: boolean;
    modification_request?: Record<string, any>;
    created_date: string;
    updated_date: string;
}

export interface Order {
    id: string;
    order_number: string;
    brand: 'sneaker_studio' | 'urbanwear';
    customer_email: string;
    customer_name: string;
    customer_phone: string;
    delivery_option: 'standard' | 'express' | 'pickup';
    delivery_address?: string;
    delivery_city?: string;
    delivery_region?: string;
    delivery_fee: number;
    items: OrderItem[];
    subtotal: number;
    total: number;
    status: 'pending' | 'confirmed' | 'processing' | 'ready' | 'shipped' | 'delivered' | 'cancelled';
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
    payment_method?: string;
    tracking_number?: string;
    carrier?: string;
    current_location?: string;
    estimated_delivery?: string;
    tracking_updated?: string;
    notes?: string;
    created_date: string;
    updated_date: string;
}

export interface OrderItem {
    product_id: string;
    product_name: string;
    quantity: number;
    price: number;
    size: string;
    color: string;
    image: string;
}

export interface Review {
    id: string;
    type: 'product' | 'service' | 'staff';
    reference_id: string;
    customer_email: string;
    customer_name?: string;
    rating: number;
    comment?: string;
    verified: boolean;
    approved: boolean;
    helpful_count?: number;
    created_date: string;
    updated_date: string;
}

export interface ContentPage {
    id: string;
    type: 'page' | 'blog_post';
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    featured_image?: string;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string[];
    status: 'draft' | 'published' | 'archived';
    published_date?: string;
    author?: string;
    category?: string;
    tags?: string[];
    created_date: string;
    updated_date: string;
}

export interface Wishlist {
    id: string;
    user_email: string;
    product_id: string;
    product_name: string;
    product_image?: string;
    product_price: number;
    product_brand: string;
    created_date: string;
}

export interface UserActivity {
    id: string;
    user_email?: string;
    session_id: string;
    activity_type: 'product_view' | 'add_to_cart' | 'purchase' | 'search' | 'filter';
    product_id?: string;
    product_category?: string;
    product_brand?: string;
    page_url?: string;
    search_query?: string;
    filters_applied?: Record<string, any>;
    created_date: string;
}

// Helper functions for common operations
export const api = {
    // Products
    async getProducts(brand?: string, filters?: Record<string, any>) {
        const query = { ...filters };
        if (brand) query.brand = brand;
        return base44.entities.Product.filter(query, '-created_date', 100);
    },

    async getProductById(id: string) {
        return base44.entities.Product.get(id);
    },

    async searchProducts(searchTerm: string, brand?: string) {
        const query: Record<string, any> = {};
        if (brand) query.brand = brand;
        // Implement search logic based on Base44 capabilities
        return base44.entities.Product.filter(query, '-created_date', 100);
    },

    // Services
    async getServices(brand?: string) {
        const query: Record<string, any> = { available: true };
        if (brand) query.brand = brand;
        return base44.entities.Service.filter(query, '-created_date', 100);
    },

    // Staff
    async getStaff(brand: string = 'afrostyle_salon') {
        return base44.entities.Staff.filter({ brand, available: true }, '-rating', 100);
    },

    // Bookings
    async createBooking(data: Partial<Booking>) {
        return base44.entities.Booking.create({
            ...data,
            booking_number: `BK${Date.now()}`,
            created_date: new Date().toISOString(),
            updated_date: new Date().toISOString(),
        });
    },

    async getMyBookings(email: string) {
        return base44.entities.Booking.filter({ customer_email: email }, '-created_date', 100);
    },

    // Orders
    async createOrder(data: Partial<Order>) {
        return base44.entities.Order.create({
            ...data,
            order_number: `ORD${Date.now()}`,
            created_date: new Date().toISOString(),
            updated_date: new Date().toISOString(),
        });
    },

    async getMyOrders(email: string) {
        return base44.entities.Order.filter({ customer_email: email }, '-created_date', 100);
    },

    // Reviews
    async getReviews(type: string, referenceId: string) {
        return base44.entities.Review.filter({
            type,
            reference_id: referenceId,
            approved: true
        }, '-created_date', 100);
    },

    async createReview(data: Partial<Review>) {
        return base44.entities.Review.create({
            ...data,
            verified: false,
            approved: false,
            created_date: new Date().toISOString(),
            updated_date: new Date().toISOString(),
        });
    },

    // Wishlist
    async getWishlist(email: string) {
        return base44.entities.Wishlist.filter({ user_email: email }, '-created_date', 100);
    },

    async addToWishlist(email: string, product: Partial<Product>) {
        return base44.entities.Wishlist.create({
            user_email: email,
            product_id: product.id!,
            product_name: product.name!,
            product_image: product.images?.[0],
            product_price: product.price!,
            product_brand: product.brand!,
            created_date: new Date().toISOString(),
        });
    },

    // User Activity
    async trackActivity(data: Partial<UserActivity>) {
        return base44.entities.UserActivity.create({
            ...data,
            created_date: new Date().toISOString(),
        });
    },

    // Content Pages
    async getContentBySlug(slug: string) {
        const results = await base44.entities.ContentPage.filter({
            slug,
            status: 'published'
        }, '-created_date', 1);
        return results[0] || null;
    },

    async getBlogPosts() {
        return base44.entities.ContentPage.filter({
            type: 'blog_post',
            status: 'published'
        }, '-published_date', 20);
    },

    // File Upload
    async uploadFile(file: File) {
        return base44.files.upload(file);
    },

    // Email
    async sendEmail(to: string, subject: string, body: string) {
        return base44.integrations.Core.SendEmail({ to, subject, body });
    },
};

export default base44;
