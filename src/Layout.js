import React, { useEffect } from 'react';
import { CartProvider } from '@/components/cart/CartProvider';
import SupportChatbot from '@/components/chat/SupportChatbot';

const seoData = {
  Home: {
    title: 'Resh Business Center | Premium Sneakers, Salon & Fashion in Ghana',
    description: 'Discover premium sneakers, professional sneaker cleaning, African-inspired styling at AfroStyle Salon, and urban fashion at Resh Business Center, Accra, Ghana.'
  },
  SneakerShop: {
    title: 'Sneaker Shop | Buy Premium Sneakers in Ghana | Resh Sneaker Studio',
    description: 'Shop authentic Nike, Adidas, Jordan sneakers in Ghana. New, pre-owned & restored kicks. Professional sneaker cleaning services available.'
  },
  SalonServices: {
    title: 'AfroStyle Salon Services | Braids, Locs, Natural Hair Ghana',
    description: 'Book professional African hairstyling services. Expert stylists for braids, locs, twists, cornrows and natural hair care in Accra.'
  },
  SalonStylists: {
    title: 'Our Stylists | AfroStyle Salon Ghana | Expert Hair Stylists',
    description: 'Meet our talented team of professional hair stylists specializing in African hairstyles, braids, locs, and natural hair care.'
  },
  SneakerServices: {
    title: 'Sneaker Cleaning Services Ghana | Professional Shoe Care',
    description: 'Professional sneaker cleaning and restoration services. Deep clean, premium care, and restoration for all sneaker brands.'
  },
  Cart: {
    title: 'Your Cart | Resh Business Center',
    description: 'Review your shopping cart. Sneakers, cleaning services, and salon bookings all in one place.'
  },
  Checkout: {
    title: 'Checkout | Resh Business Center Ghana',
    description: 'Complete your purchase securely. Multiple payment options including Mobile Money, Card, and Bank Transfer.'
  }
};

export default function Layout({ children, currentPageName }) {
  const isAdminPage = currentPageName?.startsWith('Admin');

  useEffect(() => {
    const pageSeo = seoData[currentPageName] || {
      title: 'Resh Business Center | Ghana',
      description: 'Your premier destination for sneaker care, African-inspired styling, and contemporary fashion in Ghana.'
    };

    document.title = pageSeo.title;

    let metaDescription = document.querySelector('meta[name="description"]');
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
        <SupportChatbot />
        <style>{`
          :root {
            --color-primary: #FFD700;
            --color-bg-dark: #0A0A0A;
            --color-bg-card: #1A1A1A;
          }
          
          body {
            background-color: #0A0A0A;
            color: white;
          }
          
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #1A1A1A;
          }
          
          ::-webkit-scrollbar-thumb {
            background: #FFD700;
            border-radius: 4px;
          }
          
          ::selection {
            background: rgba(255, 215, 0, 0.3);
          }
        `}</style>
        {children}
      </div>
    </CartProvider>
  );
}