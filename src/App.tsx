import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './Layout';

// Public Pages
import Home from './Pages/Home';
import SneakerShop from './Pages/SneakerShop';
import UrbanwearShop from './Pages/UrbanwearShop';
import SneakerServices from './Pages/SneakerServices';
import SalonServices from './Pages/SalonServices';
import SalonStylists from './Pages/SalonStylists';
import Blog from './Pages/Blog';
import ProductDetail from './Pages/ProductDetail';
import ContentPage from './Pages/ContentPage';

// User Pages
import Cart from './Pages/Cart';
import Checkout from './Pages/Checkout';
import Wishlist from './Pages/Wishlist';
import Profile from './Pages/Profile';
import SneakerBooking from './Pages/SneakerBooking';
import SalonBooking from './Pages/SalonBooking';

// Admin Pages
import AdminDashboard from './Pages/AdminDashboard';
import AdminAnalytics from './Pages/AdminAnalytics';
import AdminProducts from './Pages/AdminProducts';
import AdminInventory from './Pages/AdminInventory';
import AdminOrders from './Pages/AdminOrders';
import AdminBookings from './Pages/AdminBookings';
import AdminCustomers from './Pages/AdminCustomers';
import AdminStaff from './Pages/AdminStaff';
import AdminServices from './Pages/AdminServices';
import AdminContent from './Pages/AdminContent';
import AdminProductDetail from './Pages/AdminProductDetail';

// Utility Pages
import NotFound from './Pages/NotFound';

function App() {
    return (
        <Router>
            <Layout>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/sneakers/shop" element={<SneakerShop />} />
                    <Route path="/sneakers/services" element={<SneakerServices />} />
                    <Route path="/sneakers/booking" element={<SneakerBooking />} />
                    <Route path="/urbanwear" element={<UrbanwearShop />} />
                    <Route path="/salon/services" element={<SalonServices />} />
                    <Route path="/salon/stylists" element={<SalonStylists />} />
                    <Route path="/salon/booking" element={<SalonBooking />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/content/:slug" element={<ContentPage />} />

                    {/* User Routes */}
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/profile" element={<Profile />} />

                    {/* Admin Routes */}
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/analytics" element={<AdminAnalytics />} />
                    <Route path="/admin/products" element={<AdminProducts />} />
                    <Route path="/admin/products/:id" element={<AdminProductDetail />} />
                    <Route path="/admin/inventory" element={<AdminInventory />} />
                    <Route path="/admin/orders" element={<AdminOrders />} />
                    <Route path="/admin/bookings" element={<AdminBookings />} />
                    <Route path="/admin/customers" element={<AdminCustomers />} />
                    <Route path="/admin/staff" element={<AdminStaff />} />
                    <Route path="/admin/services" element={<AdminServices />} />
                    <Route path="/admin/content" element={<AdminContent />} />

                    {/* 404 Route */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;
