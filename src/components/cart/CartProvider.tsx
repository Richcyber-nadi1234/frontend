import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState({ products: [], services: [] });
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('resh_cart_v2');
        if (saved) {
            setCart(JSON.parse(saved));
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (loaded) {
            localStorage.setItem('resh_cart_v2', JSON.stringify(cart));
        }
    }, [cart, loaded]);

    const addProduct = (product, quantity = 1, size = '', color = '') => {
        setCart((prev) => {
            const existing = prev.products.find(
                (p) => p.id === product.id && p.selectedSize === size && p.selectedColor === color
            );
            if (existing) {
                return {
                    ...prev,
                    products: prev.products.map((p) =>
                        p.id === product.id && p.selectedSize === size && p.selectedColor === color
                            ? { ...p, quantity: p.quantity + quantity }
                            : p
                    )
                };
            }
            return {
                ...prev,
                products: [...prev.products, { ...product, quantity, selectedSize: size, selectedColor: color }]
            };
        });
    };

    const addService = (service) => {
        setCart((prev) => {
            const existing = prev.services.find((s) => s.id === service.id);
            if (existing) return prev;
            return { ...prev, services: [...prev.services, service] };
        });
    };

    const removeProduct = (productId, size, color) => {
        setCart((prev) => ({
            ...prev,
            products: prev.products.filter(
                (p) => !(p.id === productId && p.selectedSize === size && p.selectedColor === color)
            )
        }));
    };

    const removeService = (serviceId) => {
        setCart((prev) => ({
            ...prev,
            services: prev.services.filter((s) => s.id !== serviceId)
        }));
    };

    const updateProductQuantity = (productId, size, color, quantity) => {
        if (quantity <= 0) {
            removeProduct(productId, size, color);
            return;
        }
        setCart((prev) => ({
            ...prev,
            products: prev.products.map((p) =>
                p.id === productId && p.selectedSize === size && p.selectedColor === color
                    ? { ...p, quantity }
                    : p
            )
        }));
    };

    const clearCart = () => setCart({ products: [], services: [] });

    const totalItems = cart.products.reduce((sum, p) => sum + p.quantity, 0) + cart.services.length;
    const subtotal = cart.products.reduce((sum, p) => sum + p.price * p.quantity, 0) +
        cart.services.reduce((sum, s) => sum + s.price, 0);

    return (
        <CartContext.Provider value={{
            cart,
            addProduct,
            addService,
            removeProduct,
            removeService,
            updateProductQuantity,
            clearCart,
            totalItems,
            subtotal
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);