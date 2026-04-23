import { Link } from 'react-router-dom';
import { Film, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="glass border-t border-white/10 mt-20">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <Film className="w-8 h-8 text-yellow-400" />
                            <span className="text-2xl font-bold gradient-text">CineBook</span>
                        </div>
                        <p className="text-gray-400 text-sm">
                            Your ultimate destination for booking movie tickets online. Experience cinema like never before.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/movies" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    Now Showing
                                </Link>
                            </li>
                            <li>
                                <Link to="/movies?status=comingSoon" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    Coming Soon
                                </Link>
                            </li>
                            <li>
                                <Link to="/bookings" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    My Bookings
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Support</h3>
                        <ul className="space-y-2">
                            <li>
                                <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    Help Center
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    Terms of Service
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200 text-sm">
                                    Privacy Policy
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                        <ul className="space-y-2">
                            <li className="flex items-center space-x-2 text-gray-400 text-sm">
                                <Mail className="w-4 h-4" />
                                <span>support@cinebook.com</span>
                            </li>
                            <li className="flex items-center space-x-2 text-gray-400 text-sm">
                                <Phone className="w-4 h-4" />
                                <span>+91 1234567890</span>
                            </li>
                            <li className="flex items-center space-x-2 text-gray-400 text-sm">
                                <MapPin className="w-4 h-4" />
                                <span>Mumbai, India</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/10 mt-8 pt-8 text-center text-gray-400 text-sm">
                    <p>&copy; {new Date().getFullYear()} CineBook. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
