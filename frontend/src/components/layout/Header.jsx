import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Film, User, LogOut, Menu, X, Ticket, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { logout } from '../../store/authSlice';
import toast from 'react-hot-toast';

const Header = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
        navigate('/');
    };

    return (
        <header className="sticky top-0 z-50 glass border-b border-white/10">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 group">
                        <Film className="w-8 h-8 text-yellow-400 group-hover:rotate-12 transition-transform duration-300" />
                        <span className="text-2xl font-bold gradient-text">CineBook</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center space-x-8">
                        <Link to="/movies" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">
                            Movies
                        </Link>
                        {isAuthenticated && (
                            <>
                                <Link to="/bookings" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200 flex items-center space-x-1">
                                    <Ticket className="w-4 h-4" />
                                    <span>My Bookings</span>
                                </Link>
                                <Link to="/feedback" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">
                                    Feedback
                                </Link>
                            </>
                        )}
                    </nav>

                    {/* Desktop User Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {isAuthenticated ? (
                            <>
                                {user?.role === 'admin' && (
                                    <Link to="/admin/dashboard" className="flex items-center space-x-2 text-gray-300 hover:text-yellow-400 transition-colors duration-200">
                                        <LayoutDashboard className="w-5 h-5" />
                                        <span>Dashboard</span>
                                    </Link>
                                )}
                                <Link to="/profile" className="flex items-center space-x-2 text-gray-300 hover:text-yellow-400 transition-colors duration-200">
                                    <User className="w-5 h-5" />
                                    <span>{user?.name}</span>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center space-x-2 text-gray-300 hover:text-red-400 transition-colors duration-200"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">
                                    Login
                                </Link>
                                <Link to="/register" className="btn-primary">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Auth Buttons (visible when NOT authenticated) */}
                    {!isAuthenticated && (
                        <div className="md:hidden flex items-center space-x-2">
                            <Link to="/login" className="text-sm text-gray-300 hover:text-yellow-400 transition-colors duration-200 px-3 py-2">
                                login
                            </Link>
                            <Link to="/register" className="text-sm bg-yellow-400 text-black px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition-colors duration-200">
                                Signup
                            </Link>
                        </div>
                    )}

                    {/* Mobile User Buttons (visible when authenticated) */}
                    {isAuthenticated && (
                        <div className="md:hidden flex items-center gap-2">
                            <Link
                                to="/bookings"
                                className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg transition-colors duration-200 flex items-center gap-1"
                            >
                                <Ticket className="w-3 h-3" />
                                <span>Bookings</span>
                            </Link>
                            <Link
                                to="/feedback"
                                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors duration-200"
                            >
                                Feedback
                            </Link>
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="text-white p-2"
                                title="More options"
                            >
                                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    )}
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden py-4 border-t border-white/10 animate-fade-in">
                        <nav className="flex flex-col space-y-4">
                            <Link
                                to="/movies"
                                className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Movies
                            </Link>
                            {isAuthenticated && (
                                <>
                                    <Link
                                        to="/bookings"
                                        className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        My Bookings
                                    </Link>
                                    <Link
                                        to="/feedback"
                                        className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Feedback
                                    </Link>
                                </>
                            )}
                            {isAuthenticated ? (
                                <>
                                    {user?.role === 'admin' && (
                                        <Link
                                            to="/admin/dashboard"
                                            className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            Dashboard
                                        </Link>
                                    )}
                                    <Link
                                        to="/profile"
                                        className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Profile
                                    </Link>
                                    <button
                                        onClick={() => {
                                            handleLogout();
                                            setMobileMenuOpen(false);
                                        }}
                                        className="text-left text-gray-300 hover:text-red-400 transition-colors duration-200"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="btn-primary inline-block text-center"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
