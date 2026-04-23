import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const AdminRoute = ({ children }) => {
    const { user, isAuthenticated } = useSelector(state => state.auth);
    if (!isAuthenticated || !user || user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }
    return children;
};

export default AdminRoute;
