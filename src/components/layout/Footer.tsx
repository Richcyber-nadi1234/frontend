import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-dark-800 border-t border-white/10 pt-16 pb-8">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    {/* Brand Info */}
                    <div className="space-y-6">
                        <Link to="/" className="text-2xl font-heading font-bold uppercase tracking-wider">
                            Elite<span className="text-primary">Center</span>
                        </Link>
                        <p className="text-gray-400 text-sm">
                            The ultimate destination for style, care, and fitness. Experience premium services tailored to your lifestyle.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-bold uppercase tracking-wide mb-6">Quick Links</h4>
                        <ul className="space-y-4 text-gray-400 text-sm">
                            <li><Link to="/sneaker-hub" className="hover:text-primary transition-colors">Sneaker Hub</Link></li>
                            <li><Link to="/salon" className="hover:text-primary transition-colors">AfroStyle Salon</Link></li>
                            <li><Link to="/apparel" className="hover:text-primary transition-colors">TrendFit Apparel</Link></li>
                            <li><Link to="/book" className="hover:text-primary transition-colors">Book Appointment</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="font-bold uppercase tracking-wide mb-6">Contact</h4>
                        <ul className="space-y-4 text-gray-400 text-sm">
                            <li>123 Elite Avenue, Business District</li>
                            <li>contact@elitecenter.com</li>
                            <li>+1 (555) 123-4567</li>
                        </ul>
                    </div>

                    {/* Social */}
                    <div>
                        <h4 className="font-bold uppercase tracking-wide mb-6">Follow Us</h4>
                        <div className="flex space-x-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-black transition-all">
                                <Instagram size={20} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-black transition-all">
                                <Facebook size={20} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-black transition-all">
                                <Twitter size={20} />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 text-center text-gray-500 text-sm">
                    <p>&copy; {new Date().getFullYear()} Elite Business Center. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
