import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CartProvider } from '@/components/cart/CartProvider';


interface SeoData {
    title: string;
    description: string;
}

const seoData: Record<string, SeoData> = {
    Home: {
        title: 'Resh Business Center | Premium Sneakers, Salon & Fashion in Ghana',
        description: 'Discover premium sneakers, professional sneaker cleaning, African-inspired styling at AfroStyle Salon, and urban fashion at Resh Business Center, Accra, Ghana.'
    },
    SneakerShop: {
        title: 'Sneaker Shop | Buy Premium Sneakers in Ghana | Resh Sneaker Studio',
        description: 'Shop authentic Nike, Adidas, Jordan sneakers in Ghana. New, pre-owned & restored kicks. Professional sneaker cleaning services available.'
    },
    SneakerServices: {
        title: 'Sneaker Cleaning Services Ghana | Professional Shoe Care',
        description: 'Professional sneaker cleaning and restoration services. Deep clean, premium care, and restoration for all sneaker brands.'
    },
    SneakerBooking: {
        title: 'Book Sneaker Service | Resh Business Center',
        description: 'Schedule your sneaker cleaning or restoration appointment online.'
    },
    UrbanwearShop: {
        title: 'Urban Fashion Shop | Resh Business Center Ghana',
        description: 'Shop the latest urban fashion and streetwear trends.'
    },
    SalonServices: {
        title: 'AfroStyle Salon Services | Braids, Locs, Natural Hair Ghana',
        description: 'Book professional African hairstyling services. Expert stylists for braids, locs, twists, cornrows and natural hair care in Accra.'
    },
    SalonStylists: {
        title: 'Our Stylists | AfroStyle Salon Ghana | Expert Hair Stylists',
        description: 'Meet our talented team of professional hair stylists specializing in African hairstyles, braids, locs, and natural hair care.'
    },
    SalonBooking: {
        title: 'Book Salon Appointment | AfroStyle Salon Ghana',
        description: 'Schedule your hair styling appointment with our expert stylists.'
    },
    Cart: {
        title: 'Your Cart | Resh Business Center',
        description: 'Review your shopping cart. Sneakers, cleaning services, and salon bookings all in one place.'
    },
    Checkout: {
        title: 'Checkout | Resh Business Center Ghana',
        description: 'Complete your purchase securely. Multiple payment options including Mobile Money, Card, and Bank Transfer.'
    },
    Wishlist: {
        title: 'My Wishlist | Resh Business Center',
        description: 'Your saved items and favorites.'
    },
    Profile: {
        title: 'My Profile | Resh Business Center',
        description: 'Manage your account settings and preferences.'
    },
    Blog: {
        title: 'Blog | Resh Business Center Ghana',
        description: 'Latest news, tips, and trends in sneakers, fashion, and beauty.'
    },
    ProductDetail: {
        title: 'Product Details | Resh Business Center',
        description: 'View detailed product information and specifications.'
    },
    ContentPage: {
        title: 'Resh Business Center | Ghana',
        description: 'Your premier destination for sneaker care, African-inspired styling, and contemporary fashion in Ghana.'
    },
    Admin: {
        title: 'Admin Dashboard | Resh Business Center',
        description: 'Manage your business operations.'
    }
};

// Helper to map pathname to page name
const getPageName = (pathname: string): string => {
    if (pathname === '/') return 'Home';
    if (pathname.includes('/sneakers/shop')) return 'SneakerShop';
    if (pathname.includes('/sneakers/services')) return 'SneakerServices';
    if (pathname.includes('/sneakers/booking')) return 'SneakerBooking';
    if (pathname.includes('/urbanwear')) return 'UrbanwearShop';
    if (pathname.includes('/salon/services')) return 'SalonServices';
    if (pathname.includes('/salon/stylists')) return 'SalonStylists';
    if (pathname.includes('/salon/booking')) return 'SalonBooking';
    if (pathname.includes('/cart')) return 'Cart';
    if (pathname.includes('/checkout')) return 'Checkout';
    if (pathname.includes('/wishlist')) return 'Wishlist';
    if (pathname.includes('/profile')) return 'Profile';
    if (pathname.includes('/blog')) return 'Blog';
    if (pathname.includes('/product/')) return 'ProductDetail';
    if (pathname.includes('/content/')) return 'ContentPage';
    if (pathname.includes('/admin')) return 'Admin';
    return 'Home'; // Default
};

export default function Layout({ children }: { children: React.ReactNode }) {
    const location = useLocation();
    const currentPageName = getPageName(location.pathname);
    const isAdminPage = currentPageName === 'Admin';

    useEffect(() => {
        const pageSeo = seoData[currentPageName] || {
            title: 'Resh Business Center | Ghana',
            description: 'Your premier destination for sneaker care, African-inspired styling, and contemporary fashion in Ghana.'
        };

        document.title = pageSeo.title;

        let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = 'description';
            document.head.appendChild(metaDescription);
        }
        metaDescription.content = pageSeo.description;
    }, [currentPageName]);

    if (isAdminPage) {
        return (
            <div className="min-h-screen bg-zinc-950">
                {children}
            </div>
        );
    }

    return (
        <CartProvider>
            <div className="min-h-screen bg-zinc-950">
                {children}
            </div>
        </CartProvider>
    );
}
