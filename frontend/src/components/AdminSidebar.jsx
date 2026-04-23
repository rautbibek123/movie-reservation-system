import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminSidebar = () => {
    const { user } = useSelector(state => state.auth);

    // If not admin, render nothing (route protection handled elsewhere)
    if (!user || user.role !== 'admin') return null;

    const linkClass = ({ isActive }) =>
        `block py-2 px-4 rounded hover:bg-white/10 transition-colors ${isActive ? 'bg-white/20' : ''}`;

    return (
        <aside className="w-64 bg-gray-900 text-white fixed left-0 top-16 bottom-0 overflow-y-auto z-40 border-r border-white/10 p-4">
            <h2 className="text-xl font-semibold mb-4">Admin Panel</h2>
            <nav>
                <NavLink to="/admin/dashboard" className={linkClass}>Dashboard</NavLink>
                <NavLink to="/admin/movies" className={linkClass}>Movies</NavLink>
                <NavLink to="/admin/theaters" className={linkClass}>Theaters</NavLink>
                <NavLink to="/admin/showtimes" className={linkClass}>Showtimes</NavLink>
                <NavLink to="/admin/bookings" className={linkClass}>Bookings</NavLink>
                <NavLink to="/admin/users" className={linkClass}>Users</NavLink>
                <NavLink to="/admin/coupons" className={linkClass}>Coupons</NavLink>
                <NavLink to="/admin/food" className={linkClass}>Food Items</NavLink>
                <NavLink to="/admin/logs" className={linkClass}>Activity Logs</NavLink>
            </nav>
        </aside>
    );
};

export default AdminSidebar;
