import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const EsewaSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const bookingId = searchParams.get('bookingId');

        // eSewa verification is handled by backend callback
        // Just show success and redirect
        setTimeout(() => {
            if (bookingId) {
                navigate(`/payment-success/${bookingId}`);
            } else {
                navigate('/bookings');
            }
        }, 2000);
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="card max-w-md w-full text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
                <p className="text-gray-400">Your eSewa payment was successful</p>
                <p className="text-sm text-gray-500 mt-2">Redirecting to your booking...</p>
            </div>
        </div>
    );
};

export default EsewaSuccess;
